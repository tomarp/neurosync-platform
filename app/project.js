// Project page: the landing page of neurosync.ptomar.com.

import { el } from "./ui/dom.js";
import { arrow, copyButton, ext, liveMark, productMock, scrollToId, svg } from "./ui/site.js";
import { AUTHOR, LIGHTING, LINKS, OUTPUTS, PEOPLE, PHASES, PRINCIPLES, PROJECT_FULL, STATS, STREAMS, STUDIES } from "./info.js";

/** Sections of the project page, in order; the section tracker follows this list. */
export const PROJECT_SECTIONS = [
  ["top", "Overview"], ["resources", "Outputs"], ["publications", "Publications"], ["study", "Question"], ["session", "Session"],
  ["data", "Data streams"], ["platform", "Platform"], ["method", "Method"], ["team", "Team & contact"],
];

const head = (kicker, title, lead) => el("div", { class: "s-head rv" },
  el("p", { class: "eyebrow mono" }, kicker), el("h2", { class: "h2" }, title), lead ? el("p", { class: "s-lead" }, lead) : null);

const fmt = (s) => (s === null ? "self-paced" : s >= 60 ? `${s / 60} min` : `${s} s`);

/** Seeded pseudo-random numbers, so the illustrative signals look the same on every visit. */
function rng(seed) { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }

/** Illustrative (synthetic) signal for a data-stream card. Not participant data. */
function signal(kind) {
  const W = 300, H = 72, r = rng(kind.length * 977 + 13);
  let pts = [];
  if (kind === "eeg") pts = Array.from({ length: 150 }, (_, i) => [i * 2, 36 + 13 * Math.sin(i * 0.62) * (0.6 + 0.4 * Math.sin(i * 0.05)) + (r() - 0.5) * 12]);
  if (kind === "eda") { let y = 54; pts = Array.from({ length: 150 }, (_, i) => { y += -0.08 + (i % 47 === 12 ? -14 : 0) + (r() - 0.5) * 0.6; y += (54 - y) * 0.015; return [i * 2, y]; }); }
  if (kind === "video") pts = Array.from({ length: 60 }, (_, i) => [i * 5, 40 + 18 * Math.sin(i * 0.35) * Math.cos(i * 0.11) + (r() - 0.5) * 8]);
  if (kind === "survey") {
    const bars = [4, 6, 5, 7, 3, 6, 5, 4, 6, 7, 5, 3, 4, 6];
    return svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "sig", "aria-hidden": "true" }, bars.map((b, i) =>
      svg("rect", { x: i * 21 + 4, y: H - b * 8 - 4, width: 13, height: b * 8, rx: 3, fill: "currentColor", opacity: 0.35 + b / 14 })));
  }
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "sig", "aria-hidden": "true", preserveAspectRatio: "none" },
    svg("path", { d, fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }));
}

/** Interactive session timeline with a lighting switch. */
function sessionExplorer() {
  let light = "red";
  let current = "task1";
  const detail = el("div", { class: "phase-detail", "aria-live": "polite" });
  const bar = el("div", { class: "timeline", role: "tablist", "aria-label": "Session phases" });
  const lightInfo = el("p", { class: "light-info mono" });
  const lightBtns = Object.keys(LIGHTING).map((id) => el("button", {
    type: "button", class: `light-btn light-btn--${id}`, "aria-pressed": "false", onclick: () => { light = id; paint(); },
  }, id === "red" ? "Red" : "Blue"));

  function paint() {
    document.body.dataset.light = light;
    lightBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.classList.contains(`light-btn--${light}`))));
    lightInfo.textContent = `${LIGHTING[light].spec} · n = ${LIGHTING[light].n}`;
    bar.querySelectorAll(".seg").forEach((s) => {
      const on = s.dataset.id === current;
      s.classList.toggle("is-on", on); s.setAttribute("aria-selected", String(on)); s.tabIndex = on ? 0 : -1;
    });
    const p = PHASES.find((x) => x.id === current);
    const i = PHASES.indexOf(p);
    detail.replaceChildren(
      el("p", { class: "eyebrow mono" }, `Phase ${i + 1} of ${PHASES.length} · ${fmt(p.seconds)}`),
      el("h3", { class: "h3" }, p.name),
      el("p", {}, p.what),
      p.stimulus ? el("p", { class: "stim mono" }, `♪ ${p.stimulus}`) : null,
      el("p", { class: "stim mono" }, `◐ ${LIGHTING[light].name.toLowerCase()} throughout`),
      el("div", { class: "chips" }, el("span", { class: "chips__label mono" }, "Recorded"), p.records.map((r) => el("span", { class: "chip" }, r))));
  }

  PHASES.forEach((p, i) => {
    const seg = el("button", {
      type: "button", role: "tab", class: `seg seg--${p.kind}`, dataset: { id: p.id }, style: `flex-grow:${p.seconds ?? p.width}`,
      "aria-label": `${p.name}, ${fmt(p.seconds)}`,
      onclick: () => { current = p.id; paint(); },
      onkeydown: (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
        current = PHASES[(i + k + PHASES.length) % PHASES.length].id; paint(); bar.querySelector(".is-on")?.focus();
      },
    }, el("span", { class: "seg__name" }, p.short), el("span", { class: "seg__time mono" }, fmt(p.seconds)));
    bar.append(seg);
  });
  paint();

  return el("div", { class: "explorer rv" },
    el("div", { class: "explorer__top" },
      el("div", { class: "light-switch", role: "group", "aria-label": "Lighting condition" }, el("span", { class: "mono" }, "Lighting"), lightBtns),
      lightInfo),
    bar,
    el("p", { class: "timeline__note mono" }, "Segment length = programmed duration · hatched = self-paced survey · click a phase"),
    detail);
}

const external = () => svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic" },
  svg("path", { d: "M6 3.5H3.5v9h9V10M9 3h4v4M13 3L7.5 8.5", fill: "none", stroke: "currentColor", "stroke-width": 1.5, "stroke-linecap": "round", "stroke-linejoin": "round" }));

/** One open research output: what it is, where it lives, and a ready-made citation. */
function outputCard(o) {
  return el("article", { class: "card output rv" },
    el("p", { class: "eyebrow mono" }, o.kind),
    el("h3", { class: "h3" }, o.title),
    el("p", {}, o.note),
    el("p", { class: "card__id mono" }, `${o.where} · ${o.id}`),
    ext(o.href, [el("span", {}, o.action), external()], { class: "btn btn--line btn--sm output__go" }),
    el("div", { class: "cite-box" },
      el("div", { class: "cite-box__top" }, el("span", { class: "mono" }, "How to cite"), copyButton(o.cite, `citation for the ${o.kind.toLowerCase()}`)),
      el("p", {}, o.cite)));
}

export function projectPage() {
  const quick = (node) => el("li", {}, node);
  return el("main", { class: "site site--project" },
    el("section", { class: "hero hero--full", id: "top" },
      el("div", { class: "hero__glow", "aria-hidden": "true" }),
      el("div", { class: "hero__in wrap" },
        el("div", { class: "hero__mark" }, liveMark(176)),
        el("p", { class: "eyebrow mono" }, PROJECT_FULL),
        el("h1", { class: "h1" }, "How sound and light shape the ", el("span", { class: "grad" }, "working brain and body")),
        el("p", { class: "hero__sub" }, "NEUROSYNC is a controlled human-building experiment: forty people, two cognitive tasks with binaural-beat audio, ",
          "red or blue ambient light, and EEG, wrist physiology, video and questionnaires aligned on one session timeline."),
        el("div", { class: "cta-row" },
          el("button", { type: "button", class: "btn btn--solid", onclick: () => scrollToId("study") }, "Explore the study", arrow()),
          el("a", { class: "btn btn--line", href: "#/platform" }, "Open the platform", arrow())),
        el("nav", { class: "quick", "aria-label": "Quick access" },
          el("span", { class: "quick__label mono" }, "Quick access"),
          el("ul", {},
            quick(ext(LINKS.protocol, [el("span", {}, "Protocol"), external()])),
            quick(ext(LINKS.dataset, [el("span", {}, "Dataset"), external()])),
            quick(el("button", { type: "button", onclick: () => scrollToId("publications") }, "Publications")),
            quick(ext(LINKS.project, [el("span", {}, "Code"), external()])),
            quick(el("button", { type: "button", onclick: () => scrollToId("resources") }, "How to cite"))))),
      el("div", { class: "hero__foot wrap mono" },
        el("span", {}, "University of Perugia · NEXT.ROOM · 2025"), el("span", { class: "scroll-cue" }, "Scroll"))),

    el("section", { class: "stats" }, el("div", { class: "wrap stats__in" },
      STATS.map((s) => el("div", { class: "stat rv" }, el("span", { class: "stat__v" }, s.value), el("span", { class: "stat__l" }, s.label))))),

    el("section", { class: "section", id: "resources" }, el("div", { class: "wrap" },
      head("Open research outputs", "Protocol, data, software and code",
        "Everything needed to understand, reuse or repeat the study is published with a persistent identifier. Each card carries its citation."),
      el("div", { class: "grid grid--2" }, OUTPUTS.map(outputCard)))),

    el("section", { class: "section section--band", id: "publications" }, el("div", { class: "wrap" },
      head("Publications", "Studies from NEUROSYNC", "Each study is analysed from the published dataset; its code and results are in the project repository."),
      el("ul", { class: "studies rv" }, STUDIES.map((s) => el("li", {},
        el("span", { class: `status status--${s.status.toLowerCase().replace(/\s+/g, "-")} mono` }, s.status),
        el("div", {}, el("strong", {}, s.title), el("span", { class: "muted" }, s.venue))))),
      el("p", { class: "fine rv" }, "Links to the articles are added here as they are published. Study code and results: ",
        ext(`${LINKS.project}/tree/main/studies`, "neurosync-project/studies"), "."))),

    el("section", { class: "section", id: "study" }, el("div", { class: "wrap" },
      head("The question", "Buildings act on every sense at once. Most experiments measure one sense, with one signal.",
        "NEUROSYNC combines coloured ambient light, rhythmic auditory stimulation and cognitive demand in one controlled room, and records how brain, body and judgement respond together."),
      el("ol", { class: "flow" },
        [["Multisensory exposure", "Red or blue ambient light, 10 Hz or 40 Hz binaural-beat background audio, verbal and visual tasks."],
          ["Aligned recording", "EEG, wrist physiology, video and questionnaires, cut into the same protocol phases for every session."],
          ["Traceable evidence", "Every reported value can be traced back through the analysis code to the published dataset."]]
          .map(([t, d], i) => el("li", { class: "flow__step rv" }, el("span", { class: "flow__n mono" }, `0${i + 1}`), el("h3", { class: "h3" }, t), el("p", {}, d)))),
      el("p", { class: "fine rv" }, "Setting: the ", ext(LINKS.nextroom, "NEXT.ROOM"), " test room, Environmental Applied Physics Lab, University of Perugia, ",
        "February–March 2025. Task type, beat frequency and position in the sequence are coupled by design, so their effects are not separated."))),

    el("section", { class: "section section--band", id: "session" }, el("div", { class: "wrap" },
      head("Inside a session", "One visit, seven steps, one fixed order",
        "Choose a lighting condition and click any phase to see what the participant did and what was recorded."),
      sessionExplorer())),

    el("section", { class: "section", id: "data" }, el("div", { class: "wrap" },
      head("Data", "Four streams, one timeline"),
      el("div", { class: "grid grid--4" }, STREAMS.map((s) => el("article", { class: `card card--sig sig--${s.id} rv` },
        signal(s.id), el("p", { class: "eyebrow mono" }, s.device), el("h3", { class: "h3" }, s.name), el("p", {}, s.detail)))),
      el("p", { class: "fine mono rv" }, "Signals above are illustrative, not participant data."))),

    el("section", { class: "section section--band", id: "platform" }, el("div", { class: "wrap split" },
      el("div", { class: "rv" },
        el("p", { class: "eyebrow mono" }, "The software"),
        el("h2", { class: "h2" }, "Meet the NEUROSYNC experiment platform"),
        el("p", { class: "s-lead" }, "The browser application that ran the study, rebuilt as open software: protocol files, built-in questionnaires, ",
          "operator controls and a timestamped record of every session, exported as JSON and CSV. No installation, no server."),
        el("div", { class: "cta-row" },
          el("a", { class: "btn btn--solid", href: "#/platform" }, "Open the platform", arrow()),
          ext(LINKS.source, [el("span", {}, "Source code"), external()], { class: "btn btn--line" }))),
      el("div", { class: "rv" }, productMock()))),

    el("section", { class: "section", id: "method" }, el("div", { class: "wrap" },
      head("Method", "Why the evidence holds up"),
      el("ol", { class: "principles" }, PRINCIPLES.map((p, i) => el("li", { class: "rv" },
        el("span", { class: "flow__n mono" }, String(i + 1).padStart(2, "0")), el("h3", { class: "h3" }, p.title), el("p", {}, p.text)))))),

    el("section", { class: "section section--band", id: "team" }, el("div", { class: "wrap" },
      head("Team and contact", "Who is behind NEUROSYNC"),
      el("div", { class: "grid grid--3" },
        PEOPLE.map((p) => el("article", { class: "card person rv" },
          el("div", { class: "avatar" }, initials(p.name)),
          el("h3", { class: "h3" }, p.name), el("p", {}, p.role),
          ext(`https://orcid.org/${p.orcid}`, `ORCID ${p.orcid}`, { class: "mono small" }))),
        el("article", { class: "card person rv" },
          el("p", { class: "eyebrow mono" }, "Affiliation"),
          el("h3", { class: "h3" }, "University of Perugia"),
          el("p", {}, "Environmental Applied Physics Lab at CIRIAF, Department of Engineering, Perugia, Italy."),
          el("p", { class: "muted small" }, "Part of the doctoral research of Puneet Tomar in the ", ext(LINKS.music, "MuSIC"),
            " Marie Skłodowska-Curie doctoral network on multi-sensory solutions for human-building resilience. ",
            "Approved by the University of Perugia Ethical Board (Protocol 11/2024); all participants gave informed consent."))),
      el("div", { class: "contact rv" },
        el("div", {},
          el("p", { class: "eyebrow mono" }, "Contact"),
          el("h3", { class: "h3" }, "Questions about the study, the dataset or the platform?"),
          el("p", { class: "muted" }, `Write to ${AUTHOR.name}, ${AUTHOR.affiliation}.`)),
        el("div", { class: "contact__links" },
          el("a", { class: "btn btn--solid", href: `mailto:${AUTHOR.email}` }, AUTHOR.email),
          el("div", { class: "contact__row" },
            ext(`https://orcid.org/${AUTHOR.orcid}`, "ORCID"), ext(AUTHOR.github, "GitHub"), ext(AUTHOR.linkedin, "LinkedIn")))))));
}

const initials = (name) => { const w = name.split(" "); return `${w[0][0]}${w.at(-1)[0]}`; };

