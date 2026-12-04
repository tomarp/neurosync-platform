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

// Where each stacked section starts in the page when nothing is stuck (see stackSections).
const natural = new WeakMap();

/** Document position of an element's top, ignoring sticky offsets of stacked sections. */
export function naturalTop(node) {
  return natural.has(node) ? natural.get(node) : node.getBoundingClientRect().top + scrollY;
}

/** Scroll to an element id on the current page (hash routing is used for pages). */
export function scrollToId(id, instant = false) {
  const node = document.getElementById(id);
  if (!node) return;
  const smooth = !instant && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = naturalTop(node) - (natural.has(node) ? 0 : 96);
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
}

/**
 * Stacked sections: each direct child of `container` with class "sheet" stays in place once fully read, and the next
 * one slides over it; the covered sheet recedes slightly (CSS reads --cover, 0 to 1). Sheets taller than the screen
 * scroll to their end first: their sticky top is the screen height minus their own height. Sheets with
 * data-stack="fit" scroll normally when they are taller than the screen.
 */
export function stackSections(container) {
  const sheets = [...container.children].filter((n) => n.classList.contains("sheet"));
  let frame = 0;
  function layout() {
    let y = container.getBoundingClientRect().top + scrollY;
    for (const child of container.children) {
      if (child.classList.contains("sheet")) {
        natural.set(child, y);
        // A sheet marked data-stack="fit" (a form, say) only stays in place when it fits the screen, so the next
        // sheet can never cover part of it.
        const flow = child.dataset.stack === "fit" && child.offsetHeight > innerHeight;
        child.classList.toggle("sheet--flow", flow);
        child.style.top = flow ? "" : `${Math.min(0, innerHeight - child.offsetHeight)}px`;
      }
      y += child.offsetHeight;
    }
    paint();
  }
  function paint() {
    frame = 0;
    if (!container.isConnected) { removeEventListener("scroll", schedule); removeEventListener("resize", onResize); observer.disconnect(); return; }
    sheets.forEach((sheet, i) => {
      const next = sheets[i + 1];
      // The covered sheet starts to recede once the next one has risen past 60% of the screen height, so text stays
      // crisp while the next section only peeks in.
      const start = innerHeight * 0.6;
      const p = next ? Math.min(1, Math.max(0, (start - (natural.get(next) - scrollY)) / start)) : 0;
      const value = p.toFixed(3);
      if (sheet.style.getPropertyValue("--cover") !== value) sheet.style.setProperty("--cover", value);
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function onResize() { layout(); }
  const observer = new ResizeObserver(() => layout());
  sheets.forEach((s) => observer.observe(s));
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", onResize);
  layout();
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

/** Floating header: the NEUROSYNC name and the Project | Platform toggle, nothing else. */
export function siteNav(page) {
  const tab = (id, label) => el("a", {
    class: `page-toggle__item${page === id ? " is-active" : ""}`, href: `#/${id}`, "aria-current": page === id ? "page" : null,
  }, label);
  return el("header", { class: "nav" },
    el("span", { class: "nav__brand" },
      el("img", { src: "visuals/logo/neurosync-mark.svg", alt: "", width: 38, height: 38 }),
      el("span", { class: "nav__word" }, "NEURO", el("b", {}, "SYNC"))),
    el("nav", { class: "page-toggle", "aria-label": "Site pages" }, tab("project", "Project"), tab("platform", "Platform")));
}

/** Link to a section of the project page; scrolls in place when the project page is already open. */
export function projectLink(section, label, attrs = {}) {
  return el("a", {
    href: `#/project/${section}`, ...attrs,
    onclick: (e) => { if (document.getElementById(section)) { e.preventDefault(); scrollToId(section); } },
  }, label);
}

/**
 * Section tracker. On wide screens: a rail in the left margin with a dot per section and a glowing marker that glides
 * along it as the page is read; the current section's name travels with the marker, and hovering shows every name.
 * On narrow screens: a floating pill with the current section and a progress ring; tapping it lists all sections.
 * `sections` are [id, label] pairs in page order. Listeners remove themselves when the tracker leaves the page.
 */
export function sectionTracker(sections) {
  const items = sections.map(([id, label]) => ({
    id, label,
    button: el("button", { type: "button", class: "tracker__item", onclick: () => scrollToId(id) },
      el("span", { class: "tracker__dot" }), el("span", { class: "tracker__label" }, label)),
  }));
  const fill = el("span", { class: "tracker__fill" });
  const marker = el("span", { class: "tracker__marker", "aria-hidden": "true" });
  const bubble = el("span", { class: "tracker__bubble", "aria-hidden": "true" });
  const rail = el("nav", { class: "tracker", "aria-label": "Sections on this page" },
    el("span", { class: "tracker__track", "aria-hidden": "true" }, fill), marker, bubble,
    el("ol", {}, items.map((it) => el("li", {}, it.button))));

  const ring = svg("circle", { cx: 18, cy: 18, r: 15, pathLength: 100, class: "pill__ring-on" });
  const pillLabel = el("span", { class: "pill__label" });
  const menu = el("ol", { class: "pill__menu", id: "tracker-menu", hidden: true }, items.map((it, i) => el("li", {},
    el("button", { type: "button", dataset: { i }, onclick: () => { close(); scrollToId(it.id); } }, el("span", { class: "pill__dot" }), it.label))));
  const toggle = el("button", { type: "button", class: "pill__btn", "aria-expanded": "false", "aria-controls": "tracker-menu",
    onclick: () => (menu.hidden ? open() : close()) },
  svg("svg", { viewBox: "0 0 36 36", class: "pill__ring", "aria-hidden": "true" }, svg("circle", { cx: 18, cy: 18, r: 15, class: "pill__ring-bg" }), ring),
  pillLabel, svg("svg", { viewBox: "0 0 16 16", class: "pill__chev", "aria-hidden": "true" },
    svg("path", { d: "M4 10l4-4 4 4", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" })));
  const pill = el("div", { class: "pill" }, menu, toggle);
  function open() { menu.hidden = false; toggle.setAttribute("aria-expanded", "true"); pill.classList.add("is-open"); }
  function close() { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); pill.classList.remove("is-open"); }

  const root = el("div", { class: "tracking" }, rail, pill);
  let frame = 0; let last = -1;
  function update() {
    frame = 0;
    if (!root.isConnected) { removeEventListener("scroll", schedule); removeEventListener("resize", schedule); return; }
    const line = scrollY + innerHeight * 0.35;
    const tops = items.map((it) => { const n = document.getElementById(it.id); return n ? naturalTop(n) : Infinity; });
    let active = 0;
    tops.forEach((t, i) => { if (t <= line) active = i; });
    const end = active + 1 < tops.length ? tops[active + 1] : document.documentElement.scrollHeight - innerHeight * 0.65;
    const p = Math.min(1, Math.max(0, (line - tops[active]) / Math.max(1, end - tops[active])));
    // Marker position: between the current dot and the next, by how far the current section has been read.
    const dots = items.map((it) => it.button.offsetTop + it.button.offsetHeight / 2);
    const y = active + 1 < dots.length ? dots[active] + p * (dots[active + 1] - dots[active]) : dots[active];
    marker.style.transform = `translateY(${y.toFixed(1)}px)`;
    bubble.style.transform = `translateY(${y.toFixed(1)}px)`;
    fill.style.transform = `scaleY(${((y - dots[0]) / Math.max(1, dots.at(-1) - dots[0])).toFixed(4)})`;
    if (active !== last) {
      last = active;
      items.forEach((it, i) => {
        it.button.classList.toggle("is-on", i === active);
        it.button.classList.toggle("is-done", i < active);
        if (i === active) it.button.setAttribute("aria-current", "location"); else it.button.removeAttribute("aria-current");
      });
      menu.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.i) === active));
      pillLabel.textContent = items[active].label;
      bubble.textContent = items[active].label;
      bubble.classList.remove("is-new"); void bubble.offsetWidth; bubble.classList.add("is-new");
      root.dataset.active = items[active].id;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    ring.style.strokeDashoffset = String(100 - 100 * (max > 0 ? Math.min(1, scrollY / max) : 1));
    root.classList.toggle("is-past-hero", scrollY > innerHeight * 0.5);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  requestAnimationFrame(update);
  return root;
}

const copyIcon = () => svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic copy__icon" },
  svg("rect", { x: 5.5, y: 5.5, width: 8, height: 8, rx: 1.6, fill: "none", stroke: "currentColor", "stroke-width": 1.4 }),
  svg("path", { d: "M10.5 3.5V3a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5", fill: "none", stroke: "currentColor", "stroke-width": 1.4 }));
const checkIcon = () => svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", class: "ic copy__check" },
  svg("path", { d: "M3 8.5l3.2 3L13 4.5", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" }));

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back below */ }
  const area = el("textarea", { readonly: true, style: "position:fixed;opacity:0" }); area.value = text;
  document.body.append(area); area.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch { ok = false; }
  area.remove(); return ok;
}

/** Button with a copy icon (and an optional visible label) that copies `text` to the clipboard and confirms. */
export function copyButton(text, what, label = "") {
  const msg = el("span", { class: label ? "copy__label" : "copy__msg", role: "status" }, label);
  const button = el("button", { type: "button", class: `copy${label ? " copy--label" : ""}`, title: `Copy ${what} to the clipboard`, "aria-label": `Copy ${what}` },
    el("span", { class: "copy__icons" }, copyIcon(), checkIcon()), msg);
  let timer = 0;
  button.addEventListener("click", async () => {
    const ok = await copyText(text);
    button.classList.toggle("is-done", ok);
    msg.textContent = ok ? "Copied" : "Select and copy";
    clearTimeout(timer); timer = setTimeout(() => { button.classList.remove("is-done"); msg.textContent = label; }, 1800);
  });
  return button;
}

/** Row of partner and funder logos, each centred in an identical frame. */
export function partnerLogos() {
  return el("div", { class: "logo-tiles" }, PARTNERS.map((p) =>
    ext(p.href, el("img", { src: p.src, alt: p.alt, style: `height:${p.h}px` }), { class: "logo-tile", title: p.alt })));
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

/** Site footer. The compact form (platform page) keeps the funding acknowledgement and drops the link columns. */
export function siteFooter(version, { compact = false } = {}) {
  const col = (title, ...items) => el("div", { class: "f-col" }, el("h4", { class: "mono" }, title), el("ul", {}, items.map((i) => el("li", {}, i))));
  const bottom = el("div", { class: "f-bottom mono" },
    el("span", {}, `© 2026 ${AUTHOR.name} · University of Perugia · Platform v${version} · MIT licence`),
    el("span", {}, "No tracking. Session data stay in your browser."));
  if (compact) {
    return el("footer", { class: "site-footer site-footer--compact" }, el("div", { class: "wrap" },
      el("div", { class: "f-compact" }, partnerLogos(), el("p", { class: "f-funding" }, FUNDING)), bottom));
  }
  return el("footer", { class: "site-footer" },
    el("div", { class: "wrap" },
      el("div", { class: "f-partners" },
        el("p", { class: "mono" }, "Developed at the University of Perugia within the MuSIC doctoral network"), partnerLogos(),
        el("p", { class: "f-funding" }, FUNDING)),
      el("div", { class: "f-grid" },
        el("div", { class: "f-brand" },
          el("img", { src: "visuals/logo/neurosync-logo-dark.svg", alt: `NEUROSYNC: ${PROJECT_FULL}`, class: "f-logo" }),
          el("p", {}, AUTHOR.affiliation)),
        col("Project", projectLink("top", "Overview"), ext(LINKS.protocol, "Protocol"), ext(LINKS.dataset, "Dataset"),
          projectLink("publications", "Publications"), ext(LINKS.project, "Code and results")),
        col("Platform", el("a", { href: "#/platform" }, "Run a session"), ext(LINKS.source, "Source code"), ext(LINKS.software, "Zenodo archive"),
          ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format")),
        col("Contact", projectLink("team", "Team and affiliation"),
          ext(`https://orcid.org/${AUTHOR.orcid}`, "ORCID"), ext(AUTHOR.github, "GitHub"), ext(AUTHOR.linkedin, "LinkedIn"))),
      bottom));
}
