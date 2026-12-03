// Platform page: software overview around the session console.

import { el } from "./ui/dom.js";
import { arrow, ext, productMock, scrollToId } from "./ui/site.js";
import { FEATURES, LINKS, STEPS } from "./info.js";

export const PLATFORM_SECTIONS = [["features", "Features"], ["how", "How it works"], ["console", "Console"], ["developers", "Developers"]];

const head = (kicker, title, lead) => el("div", { class: "s-head rv" },
  el("p", { class: "eyebrow mono" }, kicker), el("h2", { class: "h2" }, title), lead ? el("p", { class: "s-lead" }, lead) : null);

const EXAMPLE = `{
  "id": "task1",
  "type": "trials",
  "title": "Verbal-semantic task",
  "stimulus": "audio",
  "backgroundAudio": "auditoryBeats/10HzBinauralBeats.mp3",
  "trialSeconds": 60,
  "options": ["There was an inconsistency in the sentence.", "…"],
  "trials": [{ "id": "verbal_01", "audio": "auditoryText/audio_1.mp3" }, …]
}`;

export function platformIntro(version, onDemo) {
  return [
    el("section", { class: "hero hero--split" },
      el("div", { class: "hero__glow", "aria-hidden": "true" }),
      el("div", { class: "wrap split split--hero" },
        el("div", { class: "hero__text" },
          el("p", { class: "eyebrow mono" }, `NEUROSYNC experiment platform · v${version}`),
          el("h1", { class: "h1" }, "Multisensory experiments ", el("span", { class: "grad" }, "in the browser")),
          el("p", { class: "hero__sub" }, "Define a protocol once and run it: timed stages, audio and image tasks, built-in questionnaires and operator controls. ",
            "Every event is logged with timestamps and exported as JSON and CSV. No installation and no server."),
          el("div", { class: "cta-row" },
            el("button", { type: "button", class: "btn btn--solid", onclick: () => scrollToId("console") }, "Start a session", arrow()),
            el("button", { type: "button", class: "btn btn--line", onclick: onDemo }, "Run the demo")),
          el("p", { class: "hero__meta mono" }, "MIT licence · offline-ready · ", ext(LINKS.software, "DOI 10.5281/zenodo.19356073"))),
        el("div", { class: "hero__visual" }, productMock()))),

    el("section", { class: "section", id: "features" }, el("div", { class: "wrap" },
      head("Features", "Everything a session needs, nothing it doesn't"),
      el("div", { class: "grid grid--3" }, FEATURES.map((f, i) => el("article", { class: "card rv" },
        el("span", { class: "flow__n mono" }, String(i + 1).padStart(2, "0")), el("h3", { class: "h3" }, f.title), el("p", {}, f.text)))))),

    el("section", { class: "section section--band", id: "how" }, el("div", { class: "wrap" },
      head("How it works", "From protocol file to exported record"),
      el("ol", { class: "steps" }, STEPS.map((s, i) => el("li", { class: "rv" },
        el("span", { class: "steps__n mono" }, String(i + 1)), el("h3", { class: "h3" }, s.title), el("p", {}, s.text)))))),
  ];
}

export function platformOutro() {
  return el("section", { class: "section section--band", id: "developers" }, el("div", { class: "wrap split" },
    el("div", { class: "rv" },
      el("p", { class: "eyebrow mono" }, "For developers"),
      el("h2", { class: "h2" }, "Protocols are plain JSON"),
      el("p", { class: "s-lead" }, "Stages, timings, stimuli, response options and surveys are declared in a protocol file and validated on load. ",
        "Adapt the NEUROSYNC protocol or write your own, and load it with ", el("code", {}, "?protocol=path/to/file.json"), "."),
      el("ul", { class: "doc-links" },
        el("li", {}, ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, el("span", {}, "Protocol format"), {}), arrow()),
        el("li", {}, ext(`${LINKS.source}/blob/main/docs/data-format.md`, el("span", {}, "Exported data format"), {}), arrow()),
        el("li", {}, ext(`${LINKS.source}/blob/main/docs/version-history.md`, el("span", {}, "Version history"), {}), arrow()),
        el("li", {}, ext(LINKS.source, el("span", {}, "Source code on GitHub"), {}), arrow())),
      el("p", { class: "fine" }, "The 2025 sessions were run with the study-period version of the platform, archived as v1.0.0 (",
        ext(LINKS.softwareStudyVersion, "10.5281/zenodo.19356074"), "). The built-in protocol reproduces its stages and timings.")),
    el("pre", { class: "code rv", "aria-label": "Example protocol stage" }, el("code", {}, EXAMPLE))));
}
