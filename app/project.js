// Project page: the landing page of neurosync.ptomar.com.

import { el } from "./ui/dom.js";
import { partnerLogos } from "./ui/site.js";
import { CITATIONS, LINKS, OUTPUTS, PEOPLE, PROJECT_FULL, STUDIES, AUTHOR } from "./info.js";

const ext = (href, text, attrs = {}) => el("a", { href, target: "_blank", rel: "noopener", ...attrs }, text);
const section = (id, kicker, title, ...body) =>
  el("section", { class: "p-section", id }, el("p", { class: "kicker" }, kicker), el("h2", { class: "p-title" }, title), ...body);

const SEQUENCE = [
  { name: "Entry survey", detail: "self-paced", kind: "survey" },
  { name: "Acclimation", detail: "150 s", kind: "rest" },
  { name: "Eyes-open baseline", detail: "300 s", kind: "rest" },
  { name: "Block 1 · verbal-semantic", detail: "10 Hz binaural beats · 10 × 60 s", kind: "task1" },
  { name: "Post-task survey", detail: "self-paced", kind: "survey" },
  { name: "Block 2 · visuospatial", detail: "40 Hz binaural beats · 10 × 60 s", kind: "task2" },
  { name: "Post-task survey", detail: "self-paced", kind: "survey" },
];

const MODALITIES = [
  { name: "EEG", detail: "Muse S headband, 4 channels (TP9, AF7, AF8, TP10), 256 Hz." },
  { name: "Wrist physiology", detail: "Empatica EmbracePlus: blood volume pulse and acceleration (64 Hz), electrodermal activity (4 Hz), skin temperature (1 Hz)." },
  { name: "Video", detail: "Participant video for face, gesture and posture features. Not shared, to protect privacy." },
  { name: "Questionnaires", detail: "Entry survey (screening, fatigue, mood, thermal sensation) and a 21-item post-task survey after each block." },
];

export function projectPage() {
  return el("main", { class: "project" },
    el("section", { class: "p-hero" },
      el("img", { class: "p-hero__logo", src: "visuals/logo/neurosync-logo-dark.svg", alt: `NEUROSYNC: ${PROJECT_FULL}` }),
      el("h1", { class: "p-hero__title" }, "How do sound, light and cognitive demand shape what the body and brain do indoors?"),
      el("p", { class: "lead" },
        "NEUROSYNC is a controlled human-building experiment at the University of Perugia. Forty participants performed two ",
        "cognitive tasks with binaural-beat background audio under red or blue ambient lighting, while EEG, wrist physiology, ",
        "video and questionnaires were recorded and aligned on a common session timeline."),
      el("div", { class: "actions" },
        el("a", { class: "button button--primary", href: "#/platform" }, "Open the platform"),
        ext(LINKS.dataset, "Dataset", { class: "button" }),
        ext(LINKS.protocol, "Protocol", { class: "button" }),
        ext(LINKS.project, "Code and results", { class: "button" })),
      el("dl", { class: "facts" },
        [["40", "participants, one session each"], ["2", "lighting conditions: red and blue"], ["2", "task blocks: 10 Hz and 40 Hz"],
          ["4", "data streams, aligned per session"]].map(([n, t]) => el("div", { class: "fact" }, el("dt", {}, n), el("dd", {}, t))))),

    section("design", "Study design", "One visit, one fixed sequence",
      el("div", { class: "p-grid p-grid--2" },
        el("div", {},
          el("p", {}, "Each participant completed one seated session in the ", ext(LINKS.nextroom, "NEXT.ROOM"),
            " test room of the Environmental Applied Physics Lab, University of Perugia, between February and March 2025."),
          el("p", {}, "Twenty sessions ran under red and twenty under blue ambient lighting, held constant through the session. ",
            "Sessions were spread over four time-of-day strata of ten sessions each."),
          el("p", { class: "note" }, "Task type, beat frequency and position in the sequence are coupled by design, so their effects cannot be separated. ",
            "Binaural-beat frequencies are the nominal values of the audio files.")),
        el("div", { class: "conditions" },
          el("div", { class: "condition condition--red" }, el("strong", {}, "Red ambient lighting"), el("span", {}, "White + Red · 221.3 lx · 3750 K"), el("span", {}, "n = 20")),
          el("div", { class: "condition condition--blue" }, el("strong", {}, "Blue ambient lighting"), el("span", {}, "White + Blue · 216.8 lx · 4359 K"), el("span", {}, "n = 20")))),
      el("ol", { class: "sequence" }, SEQUENCE.map((s, i) =>
        el("li", { class: `step step--${s.kind}` }, el("span", { class: "step__n" }, String(i + 1)), el("strong", {}, s.name), el("span", {}, s.detail))))),

    section("measurements", "Measurements", "Four streams, one session timeline",
      el("div", { class: "p-grid p-grid--4" }, MODALITIES.map((m) =>
        el("article", { class: "card" }, el("h3", {}, m.name), el("p", {}, m.detail)))),
      el("p", { class: "note" }, "The experiment platform presents every stage and logs it with timestamps, so the separately recorded streams can be aligned.")),

    section("outputs", "Open research outputs", "Protocol, data, software and code",
      el("div", { class: "p-grid p-grid--2" }, OUTPUTS.map((o) =>
        el("article", { class: "card card--output" },
          el("p", { class: "card__kind" }, o.kind),
          el("h3", {}, ext(o.href, o.title)),
          el("p", {}, o.note),
          el("p", { class: "card__id" }, `${o.where} · ${o.id}`))))),

    section("studies", "Studies", "Research based on NEUROSYNC",
      el("ul", { class: "studies" }, STUDIES.map((s) =>
        el("li", {}, el("span", { class: `status status--${s.status.toLowerCase().replace(/\s+/g, "-")}` }, s.status),
          el("div", {}, el("strong", {}, s.title), el("span", { class: "muted" }, s.venue))))),
      el("p", { class: "note" }, "Each study's analysis, from the dataset to every reported value, is in the ", ext(LINKS.project, "project repository"), ".")),

    section("people", "People and affiliation", "Who is behind NEUROSYNC",
      el("div", { class: "p-grid p-grid--2" },
        el("div", {},
          el("p", { class: "affiliation" }, AUTHOR.affiliation),
          el("ul", { class: "people" }, PEOPLE.map((p) =>
            el("li", {}, el("strong", {}, p.name), el("span", { class: "muted" }, p.role), ext(`https://orcid.org/${p.orcid}`, `ORCID ${p.orcid}`, { class: "small" }))))),
        el("div", {},
          el("p", {}, "NEUROSYNC is part of the doctoral research of Puneet Tomar within the ", ext(LINKS.music, "MuSIC"),
            " Marie Skłodowska-Curie doctoral network on multi-sensory solutions for human-building resilience."),
          el("p", {}, "The study was approved by the University of Perugia Ethical Board (Protocol 11/2024). All participants gave informed consent.")))),

    section("cite", "Cite", "How to cite NEUROSYNC",
      el("div", { class: "citations" }, CITATIONS.map((c) =>
        el("div", { class: "citation" }, el("p", { class: "card__kind" }, c.label), el("p", { class: "citation__text" }, c.text),
          el("button", { class: "button button--small", type: "button", onclick: (e) => copy(c.text, e.currentTarget) }, "Copy"))))),

    el("section", { class: "p-section p-partners" }, el("p", { class: "note" }, "Developed at the University of Perugia within the MuSIC doctoral network"), partnerLogos()));
}

function copy(text, button) {
  navigator.clipboard?.writeText(text).then(() => {
    const label = button.textContent; button.textContent = "Copied"; setTimeout(() => { button.textContent = label; }, 1500);
  }).catch(() => {});
}
