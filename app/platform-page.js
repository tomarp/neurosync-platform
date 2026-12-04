// Platform page: a welcome that shows the session ahead, then the session console.
// Project details live on the project page.

import { el } from "./ui/dom.js";
import { ext, scrollToId, svg } from "./ui/site.js";
import { LINKS } from "./info.js";
import { timeClusterFor } from "./core/time-cluster.js";

const minutes = (s) => (s % 60 === 0 ? `${s / 60} min` : `${(s / 60).toFixed(1)} min`);

/** How long a protocol stage takes, in words. */
function stageLength(stage) {
  if (stage.type === "timer") return minutes(stage.seconds);
  if (stage.type === "trials") return `${stage.trials?.length ?? 0} × ${stage.trialSeconds} s`;
  if (stage.type === "survey") return "self-paced";
  return "";
}

/** Enter or leave full screen; the label follows the current state. */
export function fullscreenButton(extraClass = "btn btn--line") {
  const label = el("span", {});
  const icon = svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic ic--fs" },
    svg("path", { d: "M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  const button = el("button", { type: "button", class: `fs-btn ${extraClass}`, onclick: () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  } }, icon, label);
  const sync = () => {
    if (!button.isConnected) { document.removeEventListener("fullscreenchange", sync); return; }
    label.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  };
  document.addEventListener("fullscreenchange", sync);
  label.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  return button;
}

/** Stage weights for the compact stage strip: timed stages by duration, others by a nominal width. */
function stageWeight(stage) {
  if (stage.type === "timer") return stage.seconds;
  if (stage.type === "trials") return (stage.trials?.length ?? 0) * stage.trialSeconds;
  if (stage.type === "survey") return 140;
  return 40;
}

/** Local time in the protocol's time zone, with the time-of-day stratum it falls in; updates every second. */
function clockCard(session) {
  const zone = session.timezone || "UTC";
  const time = el("span", { class: "stat-card__big mono" });
  const stratum = el("span", { class: "stat-card__sub" });
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  const card = el("div", { class: "stat-card" }, el("span", { class: "stat-card__lbl mono" }, `Local time · ${zone}`), time, stratum);
  const tick = () => {
    if (card.dataset.started && !card.isConnected) { clearInterval(timer); return; }
    card.dataset.started = "1";
    const now = new Date();
    time.textContent = fmt.format(now);
    const id = timeClusterFor(now, session);
    const c = (session.timeClusters ?? []).find((x) => x.id === id);
    stratum.textContent = c ? `Stratum ${c.id} · ${c.label}` : "No time-of-day stratum";
  };
  const timer = setInterval(tick, 1000);
  tick();
  return card;
}

/** Sessions stored in this browser: every unfinished one with its own Resume, and how many finished ones can be exported. */
function sessionsCard(sessions, nStages, onResume) {
  const unfinished = sessions.filter((s) => s.status === "running");
  const finished = sessions.length - unfinished.length;
  return el("div", { class: `stat-card${unfinished.length ? " stat-card--wide" : ""}` },
    el("span", { class: "stat-card__lbl mono" }, "Recorded sessions"),
    el("span", { class: "stat-card__big mono" }, String(sessions.length)),
    unfinished.length ? el("ul", { class: "unfinished" }, unfinished.map((s) => el("li", {},
      el("span", { class: "unfinished__id mono" }, s.sessionId),
      el("span", { class: "unfinished__at" }, `stage ${s.stageIndex + 1} of ${nStages}`),
      el("button", { type: "button", class: "stat-card__action", onclick: () => onResume(s.sessionId) }, "Resume")))) : null,
    el("span", { class: "stat-card__sub" },
      sessions.length === 0 ? "None recorded yet" : `${unfinished.length} unfinished · ${finished} finished, `,
      sessions.length ? el("button", { type: "button", class: "link-btn", onclick: () => scrollToId("saved-sessions") }, "export from the list") : null));
}

/** First panel: a status board for the operator beside the setup form. */
export function consolePanel(version, form, { protocol, minutes, sessions, onResume }) {
  const stages = protocol.stages.filter((s) => s.type !== "end");
  const unfinished = sessions.filter((s) => s.status === "running");
  const key = (k) => el("kbd", {}, k);
  return el("section", { class: "sheet sheet--first console", id: "console", dataset: { stack: "fit" } },
    el("div", { class: "welcome__glow", "aria-hidden": "true" }),
    el("div", { class: "wrap console__in" },
      el("div", { class: "welcome__text" },
        el("p", { class: "eyebrow mono" }, `NEUROSYNC experiment platform · v${version}`),
        el("h1", { class: "h1 welcome__title" }, "Session console"),
        el("p", { class: "welcome__sub" }, "Register the participant, confirm that every recording device is running, and record. ",
          "Stages run in a fixed order and every event is timestamped."),
        el("div", { class: "board" },
          clockCard(protocol.session),
          sessionsCard(sessions, stages.length + 1, onResume),
          el("div", { class: "stat-card stat-card--wide" },
            el("span", { class: "stat-card__lbl mono" }, "Protocol"),
            el("span", { class: "stat-card__title" }, protocol.title),
            el("span", { class: "strip", "aria-hidden": "true" }, stages.map((s) => el("i", {
              class: `strip__seg strip__seg--${s.type}`, style: `flex-grow:${stageWeight(s)}`, title: s.title,
            }))),
            el("span", { class: "stat-card__sub" }, `${stages.length} stages · about ${minutes} min timed, plus self-paced surveys`)),
          el("div", { class: "stat-card stat-card--wide" },
            el("span", { class: "stat-card__lbl mono" }, "During a session"),
            el("span", { class: "keys" },
              el("span", {}, key("Ctrl"), key("Shift"), key("O"), " operator panel"),
              el("span", {}, key("1"), "–", key("3"), " answer a trial"),
              el("span", {}, key("Esc"), " leave full screen")))),
        el("div", { class: "console__nav" },
          el("button", { type: "button", class: "btn btn--line btn--sm console__recordings", disabled: sessions.length === 0,
            onclick: () => scrollToId("saved-sessions") }, "Recordings", el("span", { class: "count mono" }, String(sessions.length))),
          el("button", { type: "button", class: "btn btn--line btn--sm console__details", onclick: () => scrollToId("details") }, "Details", chevronDown()))),
      form));
}

const chevronDown = () => svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic ic--down" },
  svg("path", { d: "M4 6.5l4 4 4-4", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));

/** The session ahead: stages and durations, read from the protocol. */
export function sessionAhead(protocol, timedMinutes) {
  const stages = protocol.stages.filter((s) => s.type !== "end");
  return el("div", { class: "journey", "aria-label": "Protocol stages" },
    el("p", { class: "journey__head mono" }, el("span", {}, "Protocol stages"), el("span", {}, `≈ ${timedMinutes} min + surveys`)),
    el("ol", {}, stages.map((s, i) => el("li", { class: `journey__step journey__step--${s.type}` },
      el("span", { class: "journey__n mono" }, String(i + 1).padStart(2, "0")),
      el("span", { class: "journey__dot", "aria-hidden": "true" }),
      el("span", { class: "journey__name" }, s.title),
      el("span", { class: "journey__len mono" }, stageLength(s))))),
    el("p", { class: "journey__foot mono" }, protocol.title));
}

/** Operating notes beside the protocol stages. */
export function goodToKnow() {
  const tip = (title, ...text) => el("li", {}, el("strong", {}, title), el("span", {}, ...text));
  return el("section", { class: "panel" },
    el("h2", {}, "Operating notes"),
    el("ul", { class: "tips" },
      tip("Quick demo", "Runs every stage at ten times normal speed. Exit demo returns to the console; demo records are discarded."),
      tip("Full screen", "Sessions open in full screen. The control in the top-right corner leaves or re-enters full screen."),
      tip("Operator controls", "Press ", el("kbd", {}, "Ctrl"), " ", el("kbd", {}, "Shift"), " ", el("kbd", {}, "O"),
        " during a session to pause, skip a stage, add a note or abort."),
      tip("Data storage", "Each session is saved in this browser as it runs and can be resumed after a reload. Export the files when the session ends."),
      tip("Custom protocol", "Load a protocol file with ", el("code", {}, "?protocol=path/to/file.json"), ".")),
    el("p", { class: "p-links" },
      ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format"),
      ext(`${LINKS.source}/blob/main/docs/data-format.md`, "Data format"),
      ext(LINKS.source, "Source code"),
      ext(LINKS.software, "Cite (DOI)")));
}
