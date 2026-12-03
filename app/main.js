// NEUROSYNC experiment platform: application entry point.

import { el, mount, download } from "./ui/dom.js";
import { SessionRunner } from "./ui/runner.js";
import { validateProtocol, scaleDurations, timedDurationSeconds } from "./core/protocol.js";
import { validateSurvey } from "./core/survey.js";
import { timeClusterFor } from "./core/time-cluster.js";
import { createRecord, logEvent } from "./core/record.js";
import { buildExports } from "./core/export.js";
import { createStore, makeSessionId } from "./core/store.js";
import { siteNav, siteFooter, revealOnScroll, arrow, scrollToId } from "./ui/site.js";
import { projectPage, PROJECT_SECTIONS } from "./project.js";
import { platformIntro, platformOutro, PLATFORM_SECTIONS } from "./platform-page.js";
import { LINKS as INFO_LINKS, PROJECT_FULL } from "./info.js";

export const APP = { name: "NEUROSYNC experiment platform", version: "2.0.0" };
const DEFAULT_PROTOCOL = "protocols/neurosync-2025.json";
const LINKS = { ...INFO_LINKS, analysis: INFO_LINKS.project };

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

const topbar = () => siteNav("platform", PLATFORM_SECTIONS,
  el("button", { type: "button", class: "btn btn--solid btn--sm nav__cta", onclick: () => scrollToId("console") }, "Run a session", arrow()));
const shell = (...children) => el("main", { class: "site site--platform" }, el("div", { class: "wrap wrap--top" }, children));

function aboutPanel(protocol) {
  const minutes = Math.round(timedDurationSeconds(protocol) / 60);
  return el("section", { class: "panel" },
    el("h2", {}, "About"),
    el("p", {}, "The NEUROSYNC experiment platform runs a multimodal experiment session in the browser. It presents each stage of the protocol, ",
      "plays the auditory stimuli, collects survey and task responses, and records a timestamped log of every stage, trial and operator action. ",
      "Physiological, EEG and video recordings are made with their own devices; the event log supports aligning them."),
    el("p", {}, `Protocol: ${protocol.title} (${protocol.stages.length} stages, about ${minutes} minutes of timed stages plus self-paced surveys).`),
    el("p", {}, "Data stay in this browser until you export them. Nothing is sent to a server."),
    el("ul", { class: "link-list" },
      el("li", {}, el("a", { href: LINKS.protocol }, "Study protocol (protocols.io)")),
      el("li", {}, el("a", { href: LINKS.dataset }, "Study dataset (Zenodo)")),
      el("li", {}, el("a", { href: LINKS.software }, "Software archive (Zenodo)")),
      el("li", {}, el("a", { href: LINKS.source }, "Source code (GitHub)")),
      el("li", {}, el("a", { href: LINKS.analysis }, "Analysis code (GitHub)"))));
}

function sessionsPanel(onResume) {
  const sessions = store.list();
  if (sessions.length === 0) return null;
  return el("section", { class: "panel" },
    el("h2", {}, "Sessions in this browser"),
    el("table", { class: "sessions" },
      el("thead", {}, el("tr", {}, ["Session", "Condition", "Mode", "Status", "Events", ""].map((h) => el("th", {}, h)))),
      el("tbody", {}, sessions.map((s) => el("tr", {},
        el("td", {}, s.sessionId), el("td", {}, s.condition), el("td", {}, s.mode), el("td", {}, s.status), el("td", {}, String(s.nEvents)),
        el("td", { class: "sessions__actions" },
          s.status === "running" ? el("button", { class: "button button--small", type: "button", onclick: () => onResume(s.sessionId) }, "Resume") : null,
          el("button", { class: "button button--small", type: "button", onclick: () => exportAll(store.load(s.sessionId)) }, "Export"),
          el("button", {
            class: "button button--small button--quiet", type: "button",
            onclick: (e) => {
              if (e.currentTarget.dataset.confirm !== "1") { e.currentTarget.dataset.confirm = "1"; e.currentTarget.textContent = "Confirm delete"; return; }
              store.remove(s.sessionId); renderHome();
            },
          }, "Delete")))))));
}

function setupForm(protocol, surveys) {
  const s = protocol.session;
  const now = new Date();
  const error = el("p", { class: "form-error", role: "alert" });
  const cluster = timeClusterFor(now, s);
  const form = el("form", { class: "setup", novalidate: true },
    el("label", {}, "Participant ID",
      el("input", { name: "participantId", required: true, placeholder: s.participantIdExample ?? "", autocomplete: "off" })),
    el("label", {}, "Lighting condition",
      el("select", { name: "condition", required: true },
        el("option", { value: "" }, "Select…"),
        s.conditions.map((c) => el("option", { value: c.id }, c.label)))),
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
      el("button", { class: "button button--primary", type: "submit", name: "mode", value: "study" }, "Start session"),
      el("button", { class: "button", type: "submit", name: "mode", value: "demo", formnovalidate: true }, "Try a demo")));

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
      if (!participantId || (pattern && !pattern.test(participantId))) {
        error.textContent = `Enter a participant ID like ${s.participantIdExample ?? "P01"}.`;
        return;
      }
      if (!condition) { error.textContent = "Select the lighting condition."; return; }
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
  return el("section", { class: "panel panel--primary" }, el("h2", {}, "New session"), form);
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
  const runDemo = () => document.querySelector('form.setup button[value="demo"]')?.click();
  mount(app, topbar(), el("main", { class: "site site--platform" },
    platformIntro(APP.version, runDemo),
    el("section", { class: "section", id: "console" }, el("div", { class: "wrap" },
      el("div", { class: "s-head" },
        el("p", { class: "eyebrow mono" }, "Session console"),
        el("h2", { class: "h2" }, "Run a NEUROSYNC session"),
        el("p", { class: "s-lead" }, "Set up the participant and condition, then start. Use the demo to see every stage at ten times speed.")),
      el("div", { class: "home-grid" }, setupForm(protocol, surveys), aboutPanel(protocol)),
      sessionsPanel((id) => resumeSession(id, protocol, surveys)))),
    platformOutro()), siteFooter(APP.version));
  revealOnScroll(app);
}

function startSession({ protocol, surveys, mode, setup, checklist }) {
  const speed = Number(params.get("speed") ?? (mode === "demo" ? 0.1 : 1));
  const runProtocol = speed !== 1 ? scaleDurations(protocol, speed) : protocol;
  const record = createRecord({ app: APP, protocol, setup, clock, environment: { ...environment(), timeScale: speed } });
  logEvent(record, clock, "setup", { checklist });
  store.save(record);
  if (mode === "study" && document.documentElement.requestFullscreen) {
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
  mount(app, stageRoot, operatorPanel(), record.session.mode === "demo" ? el("div", { class: "demo-badge" }, "Demo") : null);
  runner = new SessionRunner({
    root: stageRoot, record, protocol, surveys, clock,
    save: (r) => store.save(r),
    onFinish: (r) => renderDone(r),
  });
  runner.start(fromIndex, resumed);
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
        el("button", { class: "button", type: "button", onclick: () => renderHome() }, "Back to start"))), siteFooter(APP.version)));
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
  mount(app, siteNav("project", PROJECT_SECTIONS, el("a", { class: "btn btn--solid btn--sm nav__cta", href: "#/platform" }, "Launch platform", arrow())),
    projectPage(), siteFooter(APP.version));
  revealOnScroll(app);
}

/** "#/platform" opens the platform; any other address shows the project page. Platform parameters open the platform. */
function currentPage() {
  if (/^#\/?platform/.test(location.hash)) return "platform";
  if (!location.hash && (params.has("protocol") || params.has("speed"))) return "platform";
  return "project";
}

function render() {
  if (runner && runner.record.session.status === "running") return;   // never leave a running session
  if (currentPage() === "platform") renderHome(); else renderProject();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
