// NEUROSYNC experiment platform: application entry point.

import { el, mount, download } from "./ui/dom.js";
import { SessionRunner } from "./ui/runner.js";
import { validateProtocol, scaleDurations } from "./core/protocol.js";
import { validateSurvey } from "./core/survey.js";
import { timeClusterFor } from "./core/time-cluster.js";
import { createRecord, logEvent } from "./core/record.js";
import { buildExports } from "./core/export.js";
import { createStore, makeSessionId } from "./core/store.js";
import { siteNav, siteFooter, revealOnScroll, sectionTracker, stackSections, scrollToId } from "./ui/site.js";
import { projectPage, PROJECT_SECTIONS } from "./project.js";
import { consolePanel, sessionAhead, goodToKnow, fullscreenButton } from "./platform-page.js";
import { PROJECT_FULL } from "./info.js";

export const APP = { name: "NEUROSYNC experiment platform", version: "2.0.0" };
const DEFAULT_PROTOCOL = "protocols/neurosync-2025.json";

const clock = { now: () => Date.now(), monotonic: () => performance.now() };
const params = new URLSearchParams(location.search);
const store = createStore(window.localStorage);
const app = document.getElementById("app");
let runner = null;

async function fetchJSON(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

async function loadProtocol(path) {
  const protocol = await fetchJSON(path);
  const surveys = {};
  for (const stage of protocol.stages ?? []) {
    if (stage.type === "survey" && !(stage.survey in surveys)) {
      surveys[stage.survey] = await fetchJSON(stage.survey).catch(() => null);
    }
  }
  const errors = validateProtocol(protocol, surveys);
  for (const [path, survey] of Object.entries(surveys)) {
    if (survey) errors.push(...validateSurvey(survey).map((e) => `${path}: ${e}`));
  }
  return { protocol, surveys, errors };
}

function environment() {
  return {
    userAgent: navigator.userAgent,
    language: navigator.language,
    screen: `${screen.width}x${screen.height}`,
    viewport: `${innerWidth}x${innerHeight}`,
    timeScale: Number(params.get("speed") ?? 1),
  };
}

// --- views -------------------------------------------------------------------------------------

const topbar = () => siteNav("platform");
const shell = (...children) => el("main", { class: "site site--platform" }, el("div", { class: "wrap wrap--top" }, children));
const platformFooter = () => siteFooter(APP.version, { compact: true });

const STATUS = { running: "unfinished", completed: "completed", aborted: "aborted" };

/**
 * Recordings panel: every session stored in this browser, unfinished ones first (resume, export, delete), then
 * finished ones (export, delete). Sessions stay until deleted.
 */
function recordingsPanel(sessions, onResume, nStages) {
  const started = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" }) : "");
  const del = (s) => el("button", {
    class: "button button--small button--quiet", type: "button",
    onclick: (e) => {
      if (e.currentTarget.dataset.confirm !== "1") { e.currentTarget.dataset.confirm = "1"; e.currentTarget.textContent = "Confirm delete"; return; }
      store.remove(s.sessionId); renderHome();
    },
  }, "Delete");
  const exp = (s) => el("button", { class: "button button--small", type: "button", onclick: () => exportAll(store.load(s.sessionId)) }, "Export");
  const table = (rows, columns, cells) => el("div", { class: "table-scroll" }, el("table", { class: "sessions" },
    el("thead", {}, el("tr", {}, columns.map((h) => el("th", {}, h)))),
    el("tbody", {}, rows.map((s) => el("tr", { class: `sessions__row sessions__row--${s.status}` }, cells(s))))));
  const unfinished = sessions.filter((s) => s.status === "running");
  const finished = sessions.filter((s) => s.status !== "running");
  const group = (title, n, body) => el("div", { class: "rec-group" },
    el("h3", { class: "rec-group__title" }, title, el("span", { class: "count mono" }, String(n))), body);
  return el("section", { class: "sheet section", id: "recordings", dataset: { stack: "fit" } }, el("div", { class: "wrap" },
    el("div", { class: "s-head" },
      el("p", { class: "eyebrow mono" }, "Recordings"),
      el("h2", { class: "h2" }, "Recorded sessions"),
      el("p", { class: "s-lead" }, "Stored in this browser until deleted. Export writes the session record with its event, trial and survey tables.")),
    sessions.length === 0 ? el("p", { class: "rec-empty" }, "No sessions recorded in this browser yet.") : [
      group("Unfinished", unfinished.length, unfinished.length
        ? table(unfinished, ["Session", "Started", "Condition", "Mode", "Progress", ""], (s) => [
          el("td", { class: "mono" }, s.sessionId), el("td", {}, started(s.startedAt)), el("td", {}, s.condition), el("td", {}, s.mode),
          el("td", {}, el("span", { class: "pill-status pill-status--running" }, `stage ${s.stageIndex + 1} of ${nStages}`)),
          el("td", { class: "sessions__actions" },
            el("button", { class: "button button--small button--primary", type: "button", onclick: () => onResume(s.sessionId) }, "Resume"), exp(s), del(s))])
        : el("p", { class: "rec-empty" }, "None. Every recording in this browser has finished.")),
      group("Finished", finished.length, finished.length
        ? table(finished, ["Session", "Started", "Condition", "Mode", "Status", "Events", ""], (s) => [
          el("td", { class: "mono" }, s.sessionId), el("td", {}, started(s.startedAt)), el("td", {}, s.condition), el("td", {}, s.mode),
          el("td", {}, el("span", { class: `pill-status pill-status--${s.status}` }, STATUS[s.status] ?? s.status)), el("td", {}, String(s.nEvents)),
          el("td", { class: "sessions__actions" }, exp(s), del(s))])
        : el("p", { class: "rec-empty" }, "None yet.")),
    ]));
}

function setupForm(protocol, surveys) {
  const s = protocol.session;
  const now = new Date();
  const error = el("p", { class: "form-error", role: "alert" });
  const cluster = timeClusterFor(now, s);
  // Required fields of a recorded session: a message under the field says what is missing (a demo needs neither).
  const pid = el("input", { name: "participantId", required: true, placeholder: s.participantIdExample ?? "", autocomplete: "off",
    "aria-describedby": "pid-msg" });
  const cond = el("select", { name: "condition", required: true, "aria-describedby": "cond-msg" },
    el("option", { value: "" }, "Select…"),
    s.conditions.map((c) => el("option", { value: c.id }, c.label)));
  const pidMsg = el("span", { class: "field-error", id: "pid-msg", hidden: true });
  const condMsg = el("span", { class: "field-error", id: "cond-msg", hidden: true });
  const flag = (field, msg, text) => {
    field.classList.toggle("is-invalid", Boolean(text));
    if (text) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    msg.textContent = text; msg.hidden = !text;
  };
  pid.addEventListener("input", () => flag(pid, pidMsg, ""));
  cond.addEventListener("change", () => flag(cond, condMsg, ""));
  const form = el("form", { class: "setup", novalidate: true },
    el("label", {}, "Participant ID", pid, pidMsg),
    el("label", {}, "Lighting condition", cond, condMsg),
    (s.timeClusters ?? []).length ? el("label", {}, "Time-of-day stratum",
      el("select", { name: "timeCluster" },
        s.timeClusters.map((c) => el("option", { value: c.id, selected: c.id === cluster }, `${c.id} (${c.label})`)))) : null,
    el("label", {}, "Operator initials (optional)", el("input", { name: "operator", autocomplete: "off" })),
    el("fieldset", { class: "checklist" },
      el("legend", {}, "Before starting"),
      ["EEG headset recording", "Wearable sensor recording", "Camera recording", "Headphones connected and volume set"]
        .map((label, i) => el("label", { class: "option" }, el("input", { type: "checkbox", name: `check${i}`, value: label }), el("span", {}, label)))),
    error,
    el("div", { class: "actions" },
      el("button", { class: "button button--primary button--live", type: "submit", name: "mode", value: "study" },
        el("span", { class: "live-dot", "aria-hidden": "true" }), "Record session"),
      el("button", { class: "button", type: "submit", name: "mode", value: "demo", formnovalidate: true }, "Quick demo")));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const mode = event.submitter?.value ?? "study";
    let participantId = String(data.get("participantId") ?? "").trim();
    let condition = String(data.get("condition") ?? "");
    if (mode === "demo") {
      participantId = participantId || "DEMO";
      condition = condition || s.conditions[0].id;
    } else {
      const pattern = s.participantIdPattern ? new RegExp(s.participantIdPattern) : null;
      const example = s.participantIdExample ?? "P01";
      const pidText = !participantId ? `Enter a participant ID (e.g. ${example}).`
        : pattern && !pattern.test(participantId) ? `Participant IDs look like ${example}.` : "";
      flag(pid, pidMsg, pidText);
      flag(cond, condMsg, condition ? "" : "Select the lighting condition.");
      error.textContent = "";
      if (pidText) { pid.focus(); return; }
      if (!condition) { cond.focus(); return; }
    }
    const checklist = [...form.querySelectorAll(".checklist input")].map((i) => ({ item: i.value, checked: i.checked }));
    startSession({
      protocol, surveys, mode, checklist,
      setup: {
        sessionId: makeSessionId(participantId, new Date()), participantId, condition,
        timeCluster: String(data.get("timeCluster") ?? ""), operator: String(data.get("operator") ?? ""), mode,
      },
    });
  });
  return el("section", { class: "panel panel--primary" }, el("h2", {}, "Session setup"), form);
}

async function renderHome() {
  runner = null;
  document.body.classList.remove("is-running");
  document.title = "NEUROSYNC experiment platform · Multisensory experiments in the browser";
  delete document.body.dataset.light;
  mount(app, topbar(), shell(el("p", { class: "note" }, "Loading protocol…")));
  const path = params.get("protocol") ?? DEFAULT_PROTOCOL;
  let loaded;
  try {
    loaded = await loadProtocol(path);
  } catch (e) {
    mount(app, topbar(), shell(el("p", { class: "form-error" }, `Could not load the protocol: ${e.message}`)));
    return;
  }
  const { protocol, surveys, errors } = loaded;
  if (errors.length) {
    mount(app, topbar(), shell(
      el("h1", { class: "h2" }, "The protocol definition has problems"),
      el("ul", {}, errors.map((e) => el("li", {}, e)))));
    return;
  }
  const form = setupForm(protocol, surveys);
  const resume = (id) => resumeSession(id, protocol, surveys);
  const sessions = store.list();
  // Three stacked panels: a new recording, the recorded sessions, and the protocol details.
  const page = el("main", { class: "site site--platform" },
    consolePanel(APP.version, form, { protocol, sessions }),
    recordingsPanel(sessions, resume, protocol.stages.length),
    el("section", { class: "sheet section section--band", id: "details" }, el("div", { class: "wrap" },
      el("div", { class: "s-head" },
        el("p", { class: "eyebrow mono" }, "Details"),
        el("h2", { class: "h2" }, "Protocol and operating notes")),
      el("div", { class: "home-grid" }, sessionAhead(protocol), goodToKnow()))));
  mount(app, topbar(), page, platformFooter());
  stackSections(page);
}

function startSession({ protocol, surveys, mode, setup, checklist }) {
  const speed = Number(params.get("speed") ?? (mode === "demo" ? 0.1 : 1));
  const runProtocol = speed !== 1 ? scaleDurations(protocol, speed) : protocol;
  const record = createRecord({ app: APP, protocol, setup, clock, environment: { ...environment(), timeScale: speed } });
  logEvent(record, clock, "setup", { checklist });
  store.save(record);
  // Study sessions and demos both run in full screen, so the participant sees only the task.
  if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
  run(record, runProtocol, surveys, 0, false);
}

function resumeSession(sessionId, protocol, surveys) {
  const record = store.load(sessionId);
  if (!record) return;
  // The original monotonic origin is gone after a reload; continue from now.
  record._clock = { startedMonotonic: clock.monotonic() - (record.events.at(-1)?.t_ms ?? 0) };
  const speed = Number(record.environment?.timeScale ?? 1);
  const runProtocol = speed !== 1 ? scaleDurations(protocol, speed) : protocol;
  run(record, runProtocol, surveys, record.position.stageIndex, true);
}

function run(record, protocol, surveys, fromIndex, resumed) {
  document.body.classList.add("is-running");
  const stageRoot = el("main", { class: "run" });
  mount(app, stageRoot, operatorPanel(), runControls(record.session.mode === "demo"));
  runner = new SessionRunner({
    root: stageRoot, record, protocol, surveys, clock,
    save: (r) => store.save(r),
    onFinish: (r) => renderDone(r),
  });
  runner.start(fromIndex, resumed);
}

/** Shown during a demo: says it is a demo and offers a way out. */
/** Top-right controls of a running session: Exit demo (demos only) and full screen. */
function runControls(demo) {
  return el("div", { class: "run-controls", role: "region", "aria-label": "Session controls" },
    demo ? el("button", { type: "button", class: "demo-exit", onclick: exitDemo }, "Exit demo") : null,
    fullscreenButton("fs-corner"));
}

/** Leave a demo at any point: stop it, discard its record and return to the start page. */
function exitDemo() {
  const current = runner;
  if (!current || current.record.session.mode !== "demo") return;
  current.onFinish = () => {};
  current.abort();
  store.remove(current.record.session.sessionId);
  runner = null;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  renderHome();
  window.scrollTo(0, 0);
}

function operatorPanel() {
  const noteInput = el("input", { placeholder: "Note", "aria-label": "Operator note" });
  const panel = el("aside", { class: "operator", hidden: true, "aria-label": "Operator controls" },
    el("h2", {}, "Operator"),
    el("div", { class: "operator__row" },
      el("button", { class: "button button--small", type: "button", dataset: { action: "pause" }, onclick: (e) => {
        if (!runner) return;
        if (runner.paused) { runner.resume(); e.currentTarget.textContent = "Pause"; } else { runner.pause(); e.currentTarget.textContent = "Resume"; }
      } }, "Pause"),
      el("button", { class: "button button--small", type: "button", dataset: { action: "skip" }, onclick: () => runner?.skipStage() }, "Skip stage"),
      el("button", { class: "button button--small button--danger", type: "button", dataset: { action: "abort" }, onclick: (e) => {
        if (e.currentTarget.dataset.confirm !== "1") { e.currentTarget.dataset.confirm = "1"; e.currentTarget.textContent = "Confirm abort"; return; }
        runner?.abort();
      } }, "Abort")),
    el("form", { class: "operator__row", onsubmit: (e) => {
      e.preventDefault();
      if (noteInput.value.trim()) { runner?.note(noteInput.value.trim()); noteInput.value = ""; }
    } }, noteInput, el("button", { class: "button button--small", type: "submit" }, "Add")),
    el("p", { class: "note" }, "Ctrl+Shift+O shows or hides this panel."));
  const toggle = el("button", { class: "operator-toggle", type: "button", "aria-label": "Operator controls", onclick: () => { panel.hidden = !panel.hidden; } }, "⋯");
  return el("div", {}, toggle, panel);
}

function exportAll(record) {
  if (!record) return;
  for (const [name, text] of Object.entries(buildExports(record))) {
    download(name, text, name.endsWith(".json") ? "application/json" : "text/csv");
  }
}

function renderDone(record) {
  document.body.classList.remove("is-running");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const files = buildExports(record);
  mount(app, topbar(), shell(
    el("section", { class: "panel panel--primary" },
      el("h1", {}, record.session.status === "completed" ? "Session complete" : "Session ended"),
      el("p", {}, `Session ${record.session.sessionId}: ${record.events.length} events, ${record.trials.length} trials, ${Object.keys(record.surveys).length} surveys recorded.`),
      el("p", {}, "Export the files below and store them with the other recordings of this session. They remain available in this browser until deleted."),
      el("ul", { class: "link-list" }, Object.keys(files).map((name) => el("li", {},
        el("button", { class: "button button--small", type: "button", dataset: { file: name }, onclick: () => download(name, files[name], name.endsWith(".json") ? "application/json" : "text/csv") }, name)))),
      el("div", { class: "actions" },
        el("button", { class: "button button--primary", type: "button", onclick: () => exportAll(record) }, "Export all files"),
        el("button", { class: "button", type: "button", onclick: () => renderHome() }, "Back to start"))), platformFooter()));
}

// --- global listeners --------------------------------------------------------------------------

document.addEventListener("visibilitychange", () => {
  if (runner) runner.log("visibility", { state: document.visibilityState });
});
document.addEventListener("fullscreenchange", () => {
  if (runner) runner.log("fullscreen", { active: Boolean(document.fullscreenElement) });
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "o") {
    const panel = document.querySelector(".operator");
    if (panel) panel.hidden = !panel.hidden;
  }
});
window.addEventListener("beforeunload", (e) => {
  if (runner && runner.record.session.status === "running" && runner.record.session.mode === "study") e.preventDefault();
});

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}

// --- pages -------------------------------------------------------------------------------------

function renderProject() {
  runner = null;
  document.body.classList.remove("is-running");
  document.title = `NEUROSYNC · ${PROJECT_FULL}`;
  const page = projectPage();
  mount(app, siteNav("project"), page, sectionTracker(PROJECT_SECTIONS), siteFooter(APP.version));
  stackSections(page);
  revealOnScroll(app);
}

/**
 * "#/platform" opens the platform; any other address shows the project page, and "#/project/<section>" opens it at that
 * section. Platform parameters (?protocol=, ?speed=) without a page open the platform.
 */
function currentPage() {
  if (/^#\/?platform/.test(location.hash)) return "platform";
  if (!location.hash && (params.has("protocol") || params.has("speed"))) return "platform";
  return "project";
}

function render() {
  if (runner && runner.record.session.status === "running") return;   // never leave a running session
  if (currentPage() === "platform") { renderHome(); window.scrollTo(0, 0); return; }
  renderProject();
  const section = location.hash.match(/^#\/?project\/([\w-]+)/)?.[1];
  if (section && document.getElementById(section)) scrollToId(section, true);
  else window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
