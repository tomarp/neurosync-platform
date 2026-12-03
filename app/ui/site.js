// Site chrome shared by the project and platform pages: header with the page toggle, partner logos and footer.

import { el } from "./dom.js";
import { AUTHOR, FUNDING, LINKS, PARTNERS, PROJECT_FULL } from "../info.js";

const ext = (href, text, attrs = {}) => el("a", { href, target: "_blank", rel: "noopener", ...attrs }, text);

/** Header: logo, Project | Platform toggle, version. `page` is "project" or "platform". */
export function siteHeader(page, version) {
  const tab = (id, label, href) => el("a", {
    class: `page-toggle__item${page === id ? " is-active" : ""}`, href, "aria-current": page === id ? "page" : null,
  }, label);
  return el("header", { class: "topbar" },
    el("a", { class: "brand", href: "#/project", "aria-label": "NEUROSYNC project home" },
      el("img", { src: "visuals/logo/neurosync-logo-compact-dark.svg", alt: "NEUROSYNC" })),
    el("nav", { class: "page-toggle", "aria-label": "Site sections" },
      tab("project", "Project", "#/project"),
      tab("platform", "Platform", "#/platform")),
    el("span", { class: "topbar__version" }, `Platform v${version}`));
}

/** Row of partner and funder logos, each centred in an identical frame. */
export function partnerLogos() {
  return el("div", { class: "logo-tiles" }, PARTNERS.map((p) =>
    ext(p.href, el("img", { src: p.src, alt: p.alt, style: `height:${p.h}px` }), { class: "logo-tile", title: p.alt })));
}

/** Contact card: name, affiliation, ORCID, e-mail and profiles. */
export function authorCard() {
  return el("div", { class: "author-card" },
    el("div", { class: "author-card__head" },
      el("div", { class: "avatar" }, AUTHOR.name.split(" ").map((w) => w[0]).join("")),
      el("div", {}, el("strong", {}, AUTHOR.name), el("span", { class: "muted" }, AUTHOR.affiliation))),
    el("ul", { class: "author-card__links" },
      el("li", {}, ext(`https://orcid.org/${AUTHOR.orcid}`, `ORCID ${AUTHOR.orcid}`)),
      el("li", {}, el("a", { href: `mailto:${AUTHOR.email}` }, AUTHOR.email)),
      el("li", {}, ext(AUTHOR.github, "GitHub")),
      el("li", {}, ext(AUTHOR.linkedin, "LinkedIn"))));
}

export function siteFooter(version) {
  const col = (title, ...items) => el("div", { class: "f-col" }, el("h4", {}, title), el("ul", {}, items.map((i) => el("li", {}, i))));
  return el("footer", { class: "site-footer" },
    el("div", { class: "f-grid" },
      el("div", { class: "f-brand" },
        el("img", { src: "visuals/logo/neurosync-logo-dark.svg", alt: `NEUROSYNC: ${PROJECT_FULL}`, class: "f-logo" }),
        el("p", {}, "A multimodal human-building experiment on auditory stimulation under chromatic ambient lighting, "
          + "and the open browser platform that ran it.")),
      col("Project", el("a", { href: "#/project" }, "Overview"), ext(LINKS.protocol, "Protocol (protocols.io)"),
        ext(LINKS.dataset, "Dataset (Zenodo)"), ext(LINKS.project, "Code and results (GitHub)")),
      col("Platform", el("a", { href: "#/platform" }, "Run a session"), ext(LINKS.software, "Software archive (Zenodo)"),
        ext(LINKS.source, "Source code (GitHub)"), ext(`${LINKS.source}/blob/main/docs/version-history.md`, "Version history")),
      el("div", { class: "f-col" }, el("h4", {}, "Contact"), authorCard())),
    el("div", { class: "f-partners" }, partnerLogos()),
    el("div", { class: "f-funding" },
      el("img", { src: "visuals/logo/partners/eu_funded_dark.png", alt: "Funded by the European Union" }),
      el("p", {}, FUNDING)),
    el("div", { class: "f-bottom" },
      el("span", {}, `© 2026 ${AUTHOR.name}, University of Perugia. Platform v${version}, MIT licence. Logos belong to their owners.`),
      el("span", {}, "No tracking. Session data stay in your browser until you export them.")));
}
