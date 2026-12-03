// Site chrome shared by the project and platform pages: navigation, footer, logo mark, reveal-on-scroll.

import { el } from "./dom.js";
import { AUTHOR, FUNDING, LINKS, PARTNERS, PROJECT_FULL } from "../info.js";

const SVG = "http://www.w3.org/2000/svg";

/** SVG element helper (attributes only). */
export function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) node.setAttribute(k, String(v));
  for (const c of children.flat()) if (c) node.append(c);
  return node;
}

export const ext = (href, text, attrs = {}) => el("a", { href, target: "_blank", rel: "noopener", ...attrs }, text);

/** Arrow icon used in calls to action. */
export const arrow = () => svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic" },
  svg("path", { d: "M3 8h10M9 4l4 4-4 4", fill: "none", stroke: "currentColor", "stroke-width": "1.6", "stroke-linecap": "round", "stroke-linejoin": "round" }));

/** Scroll smoothly to an element id on the current page (hash routing is used for pages). */
export function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

/** The NEUROSYNC mark, drawn inline so its rings and wave can move. */
export function liveMark(size = 220) {
  const c = 256;
  const arc = (r, a0, a1) => {
    const p = (a) => [c + r * Math.cos(a * Math.PI / 180), c + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0); const [x1, y1] = p(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const wave = Array.from({ length: 65 }, (_, i) => {
    const x = 120 + (272 * i) / 64;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${(c - 46 * Math.sin((2 * Math.PI * (x - 120)) / 272)).toFixed(1)}`;
  }).join(" ");
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180; const [r0, r1] = i % 6 === 0 ? [198, 214] : [202, 210];
    return svg("line", { x1: c + r0 * Math.cos(a), y1: c + r0 * Math.sin(a), x2: c + r1 * Math.cos(a), y2: c + r1 * Math.sin(a),
      stroke: "#7cf0ff", "stroke-opacity": i % 6 === 0 ? 0.6 : 0.3, "stroke-width": 4, "stroke-linecap": "round" });
  });
  return svg("svg", { viewBox: "0 0 512 512", width: size, height: size, class: "live-mark", role: "img", "aria-label": "NEUROSYNC mark" },
    svg("defs", {},
      svg("linearGradient", { id: "lm-ring", x1: 0, y1: 0, x2: 1, y2: 1 }, svg("stop", { offset: 0, "stop-color": "#7cf0ff" }), svg("stop", { offset: 1, "stop-color": "#a0ff8c" })),
      svg("linearGradient", { id: "lm-wave", x1: 0, y1: 0, x2: 1, y2: 0 },
        svg("stop", { offset: 0, "stop-color": "#ff8a6a" }), svg("stop", { offset: 0.5, "stop-color": "#7cf0ff" }), svg("stop", { offset: 1, "stop-color": "#5da8ff" })),
      svg("filter", { id: "lm-glow", x: "-30%", y: "-30%", width: "160%", height: "160%" }, svg("feGaussianBlur", { stdDeviation: 10 }))),
    svg("g", { class: "live-mark__ticks" }, ticks),
    svg("circle", { cx: c, cy: c, r: 172, fill: "none", stroke: "url(#lm-ring)", "stroke-width": 30, opacity: 0.35, filter: "url(#lm-glow)" }),
    svg("circle", { cx: c, cy: c, r: 172, fill: "none", stroke: "url(#lm-ring)", "stroke-width": 20 }),
    svg("g", { class: "live-mark__arcs" },
      svg("circle", { cx: c, cy: c, r: 124, fill: "none", stroke: "#c8d9f7", "stroke-opacity": 0.16, "stroke-width": 3 }),
      svg("path", { d: arc(124, 208, 304), fill: "none", stroke: "#ff6b5e", "stroke-width": 16, "stroke-linecap": "round" }),
      svg("path", { d: arc(124, 28, 124), fill: "none", stroke: "#4f8dff", "stroke-width": 16, "stroke-linecap": "round" })),
    svg("circle", { cx: c, cy: c, r: 50, fill: "#040a13", stroke: "#2a4566", "stroke-width": 3 }),
    svg("path", { d: wave, fill: "none", stroke: "url(#lm-wave)", "stroke-width": 22, opacity: 0.35, filter: "url(#lm-glow)", "stroke-linecap": "round" }),
    svg("path", { d: wave, fill: "none", stroke: "url(#lm-wave)", "stroke-width": 12, "stroke-linecap": "round", class: "live-mark__wave" }),
    svg("circle", { cx: 120, cy: c, r: 16, fill: "#ff9b72", stroke: "#060e1a", "stroke-width": 5 }),
    svg("circle", { cx: 392, cy: c, r: 16, fill: "#5da8ff", stroke: "#060e1a", "stroke-width": 5 }),
    svg("circle", { cx: c, cy: c, r: 18, fill: "#7cf0ff", stroke: "#060e1a", "stroke-width": 5, class: "live-mark__core" }),
    svg("circle", { cx: c, cy: c, r: 6, fill: "#fff" }));
}

/** Floating navigation bar. `page` is "project" or "platform"; `sections` are [id, label] on the current page. */
export function siteNav(page, sections, cta) {
  const tab = (id, label) => el("a", {
    class: `page-toggle__item${page === id ? " is-active" : ""}`, href: `#/${id}`, "aria-current": page === id ? "page" : null,
  }, label);
  return el("header", { class: "nav" },
    el("a", { class: "nav__brand", href: "#/project", "aria-label": "NEUROSYNC project home" },
      el("img", { src: "visuals/logo/neurosync-mark.svg", alt: "", width: 28, height: 28 }),
      el("span", { class: "nav__word" }, "NEURO", el("b", {}, "SYNC"))),
    el("nav", { class: "nav__links", "aria-label": "On this page" },
      sections.map(([id, label]) => el("button", { type: "button", class: "nav__link", onclick: () => scrollToId(id) }, label))),
    el("nav", { class: "page-toggle", "aria-label": "Site sections" }, tab("project", "Project"), tab("platform", "Platform")),
    cta ?? null);
}

/** Row of partner and funder logos, each centred in an identical frame. */
export function partnerLogos() {
  return el("div", { class: "logo-tiles" }, PARTNERS.map((p) =>
    ext(p.href, el("img", { src: p.src, alt: p.alt, style: `height:${p.h}px`, loading: "lazy" }), { class: "logo-tile", title: p.alt })));
}

/** Illustrative screenshot of a running session, drawn in HTML. */
export function productMock() {
  return el("div", { class: "mock", "aria-hidden": "true" },
    el("div", { class: "mock__bar" }, el("i"), el("i"), el("i"), el("span", { class: "mono" }, "neurosync.ptomar.com/#/platform")),
    el("div", { class: "mock__body" },
      el("p", { class: "mock__kicker mono" }, "Stage 5 of 9 · Trial 4 of 10"),
      el("p", { class: "mock__title" }, "Verbal-semantic task"),
      el("div", { class: "mock__progress" }, el("span", { style: "width:44%" })),
      el("div", { class: "mock__row" },
        el("div", { class: "mock__timer" }, el("span", { class: "mono" }, "0:41")),
        el("div", { class: "mock__opts" },
          el("span", { class: "is-on" }, "There was an inconsistency in the sentence."),
          el("span", {}, "There was no inconsistency in the sentence."),
          el("span", {}, "There was an inconsistency but it was corrected."))),
      el("p", { class: "mock__foot mono" }, "♪ 10 Hz binaural-beat background audio")),
    el("div", { class: "mock__log mono" },
      el("span", {}, "00:20:31.402  trial_start  verbal_04"),
      el("span", {}, "00:20:50.118  response     option_1"),
      el("span", { class: "dim" }, "00:21:31.402  trial_end    verbal_04")));
}

/** Reveal elements with class "rv" as they scroll into view. */
export function revealOnScroll(root) {
  const items = root.querySelectorAll(".rv");
  if (navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("in")); return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((n) => io.observe(n));
}

export function siteFooter(version) {
  const col = (title, ...items) => el("div", { class: "f-col" }, el("h4", { class: "mono" }, title), el("ul", {}, items.map((i) => el("li", {}, i))));
  return el("footer", { class: "site-footer" },
    el("div", { class: "wrap" },
      el("div", { class: "f-partners" },
        el("p", { class: "mono" }, "Developed at the University of Perugia within the MuSIC doctoral network"), partnerLogos(),
        el("p", { class: "f-funding" }, FUNDING)),
      el("div", { class: "f-grid" },
        el("div", { class: "f-brand" },
          el("img", { src: "visuals/logo/neurosync-logo-dark.svg", alt: `NEUROSYNC: ${PROJECT_FULL}`, class: "f-logo", loading: "lazy" }),
          el("p", {}, AUTHOR.affiliation),
          el("p", {}, el("a", { href: `mailto:${AUTHOR.email}` }, AUTHOR.email))),
        col("Project", el("a", { href: "#/project" }, "Overview"), ext(LINKS.protocol, "Protocol"), ext(LINKS.dataset, "Dataset"),
          ext(LINKS.project, "Code and results")),
        col("Platform", el("a", { href: "#/platform" }, "Run a session"), ext(LINKS.source, "Source code"), ext(LINKS.software, "Zenodo archive"),
          ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format")),
        col("Contact", el("span", {}, AUTHOR.name), ext(`https://orcid.org/${AUTHOR.orcid}`, "ORCID"), ext(AUTHOR.github, "GitHub"),
          ext(AUTHOR.linkedin, "LinkedIn"))),
      el("div", { class: "f-bottom mono" },
        el("span", {}, `© 2026 ${AUTHOR.name} · University of Perugia · Platform v${version} · MIT licence`),
        el("span", {}, "No tracking. Session data stay in your browser."))));
}
