// Platform page: a short header and the session console. Project details live on the project page.

import { el } from "./ui/dom.js";
import { ext } from "./ui/site.js";
import { LINKS } from "./info.js";

export function platformHead(version) {
  return el("div", { class: "p-head" },
    el("p", { class: "eyebrow mono" }, `NEUROSYNC experiment platform · v${version}`),
    el("h1", { class: "h2" }, "Multisensory experiments in the browser"),
    el("p", { class: "p-head__sub" }, "Set up a session and start. Everything is recorded in this browser until you export it."));
}

/** The loaded protocol at a glance, with the few links an operator or developer needs. */
export function protocolPanel(protocol, minutes) {
  const fact = (term, value) => [el("dt", {}, term), el("dd", {}, value)];
  return el("section", { class: "panel" },
    el("h2", {}, "Protocol"),
    el("p", { class: "p-proto" }, protocol.title),
    el("dl", { class: "facts" },
      fact("Stages", String(protocol.stages.length)),
      fact("Duration", `about ${minutes} min timed, plus self-paced surveys`),
      fact("Demo", "every stage at ten times speed"),
      fact("Operator panel", [el("kbd", {}, "Ctrl"), "+", el("kbd", {}, "Shift"), "+", el("kbd", {}, "O")]),
      fact("Your protocol", el("code", {}, "?protocol=path/to/file.json"))),
    el("p", { class: "p-links" },
      ext(`${LINKS.source}/blob/main/docs/protocol-format.md`, "Protocol format"),
      ext(`${LINKS.source}/blob/main/docs/data-format.md`, "Data format"),
      ext(LINKS.source, "Source code"),
      ext(LINKS.software, "Cite (DOI)")));
}
