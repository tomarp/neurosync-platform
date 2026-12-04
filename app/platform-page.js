// Platform page: a welcome that shows the session ahead, then the session console.
// Project details live on the project page.

import { el } from "./ui/dom.js";
import { ext, svg } from "./ui/site.js";
import { LINKS } from "./info.js";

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

/** First panel: the session console. A welcome beside the setup form, and a way back into unfinished sessions. */
export function consolePanel(version, form, { onDemo, unfinished, onResume }) {
  return el("section", { class: "sheet sheet--first console", id: "console" },
    el("div", { class: "welcome__glow", "aria-hidden": "true" }),
    el("div", { class: "wrap console__in" },
      el("div", { class: "welcome__text" },
        el("p", { class: "eyebrow mono" }, `NEUROSYNC experiment platform · v${version}`),
        el("h1", { class: "h1 welcome__title" }, "Ready to run ", el("span", { class: "grad" }, "a session?")),
        el("p", { class: "welcome__sub" }, "Setting up takes about a minute. From there the platform guides the participant through every stage, ",
          "keeps time and records each answer, so you can stay with the person in the room."),
        el("div", { class: "cta-row" },
          el("button", { type: "button", class: "btn btn--line", onclick: onDemo }, "Try the demo first"),
          fullscreenButton()),
        el("p", { class: "console__note" }, "Study sessions open in full screen, so the participant sees nothing but the task. ",
          "Use full screen here to prepare the room the same way."),
        unfinished.length ? el("div", { class: "resume", role: "status" },
          el("span", {}, unfinished.length === 1 ? "An unfinished session is saved in this browser." : `${unfinished.length} unfinished sessions are saved in this browser.`),
          el("button", { type: "button", class: "btn btn--solid btn--sm", onclick: () => onResume(unfinished[0].sessionId) }, `Resume ${unfinished[0].sessionId}`)) : null,
        el("ul", { class: "assure" },
          ["Works offline", "Data stay in this browser", "Export as JSON and CSV", "Exit the demo at any time"].map((t) => el("li", {}, t)))),
      form),
    el("p", { class: "console__more mono" }, "Session overview, notes and saved sessions below"));
}

/** The session ahead: stages and durations, read from the protocol. */
export function sessionAhead(protocol, timedMinutes) {
  const stages = protocol.stages.filter((s) => s.type !== "end");
  return el("div", { class: "journey", "aria-label": "The session ahead" },
    el("p", { class: "journey__head mono" }, el("span", {}, "The session ahead"), el("span", {}, `≈ ${timedMinutes} min + surveys`)),
    el("ol", {}, stages.map((s, i) => el("li", { class: `journey__step journey__step--${s.type}` },
      el("span", { class: "journey__n mono" }, String(i + 1).padStart(2, "0")),
      el("span", { class: "journey__dot", "aria-hidden": "true" }),
      el("span", { class: "journey__name" }, s.title),
      el("span", { class: "journey__len mono" }, stageLength(s))))),
    el("p", { class: "journey__foot mono" }, protocol.title));
}

/** Short practical notes beside the setup form. */
export function goodToKnow() {
  const tip = (title, ...text) => el("li", {}, el("strong", {}, title), el("span", {}, ...text));
  return el("section", { class: "panel" },
    el("h2", {}, "Good to know"),
    el("ul", { class: "tips" },
      tip("First time here?", "Run the demo. Every stage plays at ten times speed, and the Exit demo button takes you back here."),
      tip("Full screen", "Study sessions switch to full screen when they start. The full-screen button in the corner of a running session turns it on or off."),
      tip("Operator controls", "Press ", el("kbd", {}, "Ctrl"), " ", el("kbd", {}, "Shift"), " ", el("kbd", {}, "O"),
        " during a session to pause, skip a stage, add a note or abort."),
      tip("Your data", "Sessions are saved in this browser as they run and can be resumed after a reload. Export them when you finish."),
      tip("Your own protocol", "Load a protocol file with ", el("code", {}, "?protocol=path/to/file.json"), ".")),
    el("p", { class: "p-links" },
      ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format"),
      ext(`${LINKS.source}/blob/main/docs/data-format.md`, "Data format"),
      ext(LINKS.source, "Source code"),
      ext(LINKS.software, "Cite (DOI)")));
}
