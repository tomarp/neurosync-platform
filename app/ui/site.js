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

// Stacked sections. Every card fills the screen and stops at the top, under the floating header; the next card slides
// over it while the covered card recedes (a little narrower and darker), with eased motion.
const RECEDE = 0.05;                        // how much narrower the covered card becomes
const ease = (t) => t * t * (3 - 2 * t);    // smoothstep

/**
 * Stacked sections: each direct child of `container` with class "sheet" becomes a card that sticks at its place and
 * fills the screen. Content longer than the card scrolls inside it (a spacer after the card gives the page the scroll
 * distance); then the next card slides over it and the covered cards recede into the pile (CSS reads --dim).
 * Sheets with data-stack="flow" are not cards and scroll normally (a form must never be covered while it is filled in).
 */
export function stackSections(container) {
  const cards = [];
  for (const sheet of [...container.children]) {
    if (!sheet.classList.contains("sheet")) continue;
    if (sheet.dataset.stack === "flow") { sheet.classList.add("sheet--flow"); continue; }
    const inner = el("div", { class: "sheet__inner" });
    inner.append(...sheet.childNodes);
    sheet.append(inner);
    const spacer = el("div", { class: "sheet-spacer", "aria-hidden": "true" });
    sheet.after(spacer);
    cards.push({ sheet, inner, spacer, top: 0, start: 0, extra: 0 });
    sheet.classList.add("sheet--card");
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0;
  function layout() {
    for (const c of cards) {
      const cs = getComputedStyle(c.sheet);
      const content = c.inner.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      // the last card is only as tall as its content, so the footer follows it without an empty screen
      const face = c === cards.at(-1) ? Math.min(innerHeight - c.top, Math.ceil(content)) : innerHeight - c.top;
      c.sheet.style.top = `${c.top}px`;
      c.sheet.style.height = `${face}px`;
      c.extra = Math.max(0, Math.ceil(content - face));
      c.spacer.style.height = `${c.extra}px`;
    }
    // document position at which each card has arrived at its place (its content starts there)
    let y = container.getBoundingClientRect().top + scrollY;
    const cardOf = new Map(cards.map((c) => [c.sheet, c]));
    for (const child of container.children) {
      const c = cardOf.get(child);
      if (c) { c.start = y - c.top; natural.set(child, c.start); } else if (child.classList.contains("sheet")) natural.set(child, y);
      y += child.offsetHeight;
    }
    paint();
  }
  function paint() {
    frame = 0;
    if (!container.isConnected) { removeEventListener("scroll", schedule); removeEventListener("resize", layout); observer.disconnect(); return; }
    // arrival of each card: 0 while it is in the lower part of the screen, 1 once it sits at its place
    const arrive = cards.map((c) => {
      const y = c.start + c.top - scrollY;
      const from = innerHeight * 0.75;
      return Math.min(1, Math.max(0, (from - y) / Math.max(1, from - c.top)));
    });
    cards.forEach((c, i) => {
      const inside = Math.min(c.extra, Math.max(0, scrollY - c.start));
      c.inner.style.transform = inside ? `translate3d(0, ${-inside}px, 0)` : "";
      const next = !still && i + 1 < cards.length ? ease(arrive[i + 1]) : 0;   // the card sliding over this one
      const hidden = i + 2 < cards.length && arrive[i + 2] >= 1;               // covered for good by two cards
      c.sheet.style.transform = next ? `translate3d(0, 0, 0) scale(${(1 - next * RECEDE).toFixed(4)})` : "";
      c.sheet.style.visibility = hidden ? "hidden" : "";
      const dim = next.toFixed(3);
      if (c.sheet.style.getPropertyValue("--dim") !== dim) c.sheet.style.setProperty("--dim", dim);
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  const observer = new ResizeObserver(() => layout());
  cards.forEach((c) => observer.observe(c.inner));
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", layout);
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

// Line icons of the two halves of the site (stroke follows the text colour).
const TAB_ICON = {
  // laboratory flask: the research project
  project: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    svg("path", { d: "M9 3h6M10 3v6.2L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3" }), svg("path", { d: "M7.2 15h9.6" })),
  // screen with a play button: the running platform
  platform: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
    svg("rect", { x: 2.5, y: 4, width: 19, height: 13, rx: 2.2 }), svg("path", { d: "M8 21h8M12 17v4" }), svg("path", { d: "m10.2 8.3 4.3 2.2-4.3 2.2z" })),
};

/** Full logo (footer): the mark, NEUROSYNC and the project name, as in the master logo. */
export function lockup() {
  return el("a", { class: "lockup", href: "#/project", "aria-label": `NEUROSYNC: ${PROJECT_FULL}, project page` },
    el("img", { class: "lockup__img", src: "visuals/logo/neurosync-logo-dark.svg", alt: `NEUROSYNC: ${PROJECT_FULL}`, width: 287, height: 68 }));
}

/** Floating header: the NEUROSYNC logo and the Project | Platform switch, nothing else. */
export function siteNav(page) {
  const tab = (id, label) => el("a", {
    class: `page-toggle__item${page === id ? " is-active" : ""}`, href: `#/${id}`, "aria-current": page === id ? "page" : null,
  }, el("span", { class: "page-toggle__ic" }, TAB_ICON[id]()), el("span", {}, label));
  return el("header", { class: "nav" },
    el("a", { class: "nav__brand", href: "#/project", "aria-label": "NEUROSYNC, project page" },
      el("img", { class: "nav__mark", src: "visuals/logo/neurosync-mark.svg", alt: "", width: 40, height: 40 }),
      el("img", { class: "nav__wordmark", src: "visuals/logo/neurosync-wordmark.svg", alt: "", width: 164, height: 20 }),
      el("span", { class: "sr-only" }, "NEUROSYNC")),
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

// Contact icons (ORCID, LinkedIn, Telegram, GitHub). No e-mail address is shown on the site.
const CONTACT_ICON = {
  orcid: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("circle", { cx: 12, cy: 12, r: 12, fill: "#A6CE39" }),
    svg("path", { fill: "#fff", d: "M8.2 17.6H6.7V7.4h1.5v10.2Zm-.75-11.6a.98.98 0 1 1 0-1.96.98.98 0 0 1 0 1.96ZM10.3 7.4h4c3.8 0 5.5 2.7 5.5 5.1 0 2.6-2.1 5.1-5.5 5.1h-4V7.4Zm1.5 8.8h2.4c3.4 0 4.1-2.6 4.1-3.7 0-1.9-1.2-3.7-4.2-3.7h-2.3v7.4Z" })),
  linkedin: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { fill: "currentColor",
    d: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" })),
  telegram: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { fill: "currentColor",
    d: "M21.94 4.3 18.9 18.63c-.23 1.01-.83 1.26-1.68.79l-4.64-3.42-2.24 2.15c-.25.25-.46.46-.94.46l.33-4.73 8.6-7.77c.37-.33-.08-.52-.58-.19L7.12 12.6 2.54 11.17c-1-.31-1.01-1 .21-1.48L20.6 2.8c.83-.3 1.55.2 1.34 1.5Z" })),
  github: () => svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { fill: "currentColor",
    d: "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" })),
};

/** Contact links as rows of icon and service name. */
export function contactRows() {
  const row = (kind, href, label, title) => el("li", {},
    ext(href, [el("span", { class: `contact__ic contact__ic--${kind}` }, CONTACT_ICON[kind]()), el("span", {}, label)], { class: "contact__row", title }));
  return el("ul", { class: "contact" },
    row("orcid", `https://orcid.org/${AUTHOR.orcid}`, "ORCID", `ORCID ${AUTHOR.orcid}`),
    row("linkedin", AUTHOR.linkedin, "LinkedIn", "LinkedIn"),
    row("telegram", AUTHOR.telegram, "Telegram", "Telegram (@tomarp)"),
    row("github", AUTHOR.github, "GitHub", "GitHub"));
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
        el("div", { class: "f-brand" }, lockup()),
        col("Project", projectLink("top", "Overview"), ext(LINKS.dataset, "Dataset"), ext(LINKS.protocol, "Protocol"),
          projectLink("publications", "Publications"), projectLink("team", "Team"), ext(LINKS.project, "Code and results")),
        col("Platform", el("a", { href: "#/platform" }, "New recording"), ext(LINKS.source, "Source code"), ext(LINKS.software, "Zenodo archive"),
          ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format"), ext(`${LINKS.source}/blob/main/docs/data-format.md`, "Data format")),
        el("div", { class: "f-col" }, el("h4", { class: "mono" }, "Contact"), contactRows())),
      bottom));
}
