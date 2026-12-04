// Platform page: a welcome that shows the session ahead, then the session console.
// Project details live on the project page.

import { el } from "./ui/dom.js";
import { arrow, ext } from "./ui/site.js";
import { LINKS } from "./info.js";

const minutes = (s) => (s % 60 === 0 ? `${s / 60} min` : `${(s / 60).toFixed(1)} min`);

/** How long a protocol stage takes, in words. */
function stageLength(stage) {
  if (stage.type === "timer") return minutes(stage.seconds);
  if (stage.type === "trials") return `${stage.trials?.length ?? 0} × ${stage.trialSeconds} s`;
  if (stage.type === "survey") return "self-paced";
  return "";
}

/** Welcome header: what the operator is about to run, and two ways in. */
export function platformWelcome(version, protocol, timedMinutes, { onStart, onDemo }) {
  const stages = protocol.stages.filter((s) => s.type !== "end");
  return el("section", { class: "welcome" },
    el("div", { class: "welcome__glow", "aria-hidden": "true" }),
    el("div", { class: "welcome__text" },
      el("p", { class: "eyebrow mono" }, `NEUROSYNC experiment platform · v${version}`),
      el("h1", { class: "h1 welcome__title" }, "Ready to run ", el("span", { class: "grad" }, "a session?")),
      el("p", { class: "welcome__sub" }, "Setting up takes about a minute. From there the platform guides the participant through every stage, ",
        "keeps time and records each answer, so you can stay with the person in the room."),
      el("div", { class: "cta-row" },
        el("button", { type: "button", class: "btn btn--solid", onclick: onStart }, "Set up a session", arrow()),
        el("button", { type: "button", class: "btn btn--line", onclick: onDemo }, "Try the demo first")),
      el("ul", { class: "assure" },
        ["Works offline", "Data stay in this browser", "Export as JSON and CSV", "Exit the demo at any time"].map((t) => el("li", {}, t)))),
    el("div", { class: "journey", "aria-label": "The session ahead" },
      el("p", { class: "journey__head mono" }, el("span", {}, "The session ahead"), el("span", {}, `≈ ${timedMinutes} min + surveys`)),
      el("ol", {}, stages.map((s, i) => el("li", { class: `journey__step journey__step--${s.type}` },
        el("span", { class: "journey__n mono" }, String(i + 1).padStart(2, "0")),
        el("span", { class: "journey__dot", "aria-hidden": "true" }),
        el("span", { class: "journey__name" }, s.title),
        el("span", { class: "journey__len mono" }, stageLength(s))))),
      el("p", { class: "journey__foot mono" }, protocol.title)));
}

/** Short practical notes beside the setup form. */
export function goodToKnow() {
  const tip = (title, ...text) => el("li", {}, el("strong", {}, title), el("span", {}, ...text));
  return el("section", { class: "panel" },
    el("h2", {}, "Good to know"),
    el("ul", { class: "tips" },
      tip("First time here?", "Run the demo. Every stage plays at ten times speed, and the Exit demo button takes you back here."),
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
