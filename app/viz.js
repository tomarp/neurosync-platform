// Illustrative data visualizations for the project page. All signals are synthetic (seeded), never participant data.

import { el } from "./ui/dom.js";
import { svg } from "./ui/site.js";
import { PHASES } from "./info.js";

/** Seeded pseudo-random numbers, so the drawings look the same on every visit. */
function rng(seed) { let x = seed % 2147483647 || 1; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }

/**
 * A function on [0, 1) that repeats exactly at 1: a sum of sines with whole-number frequencies and random phases.
 * Amplitudes fall off as 1/f^slope, which gives the "pink" look of physiological noise.
 */
function periodic(r, fmin, fmax, slope = 1) {
  const terms = [];
  for (let f = fmin; f <= fmax; f += 1) terms.push([f, r() * Math.PI * 2, 1 / f ** slope]);
  const norm = Math.sqrt(terms.reduce((s, [, , a]) => s + a * a, 0)) || 1;
  return (t) => terms.reduce((s, [f, ph, a]) => s + a * Math.sin(2 * Math.PI * f * t + ph), 0) / norm;
}

const pathOf = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** Two copies of one period side by side, so translating by half the width loops without a seam. */
function loop(f, width, n, y0, amp) {
  const pts = [];
  for (let i = 0; i <= 2 * n; i += 1) { const t = i / n; pts.push([(width * i) / n, y0 - amp * f(t % 1)]); }
  return pathOf(pts);
}

// --- card visuals ------------------------------------------------------------------------------

function screen(kind, ...children) {
  return el("div", { class: `viz viz--${kind}`, "aria-hidden": "true" }, children);
}

/** Four Muse channels: alpha rhythm, background activity, and blinks on the forehead channels. */
function eegViz() {
  const W = 300; const channels = ["TP9", "AF7", "AF8", "TP10"];
  const rows = channels.map((name, k) => {
    const r = rng(101 + k * 37);
    const bg = periodic(r, 1, 70, 0.9);
    const alphaPhase = r() * 6.28;
    const env = periodic(r, 1, 3, 0);
    const frontal = name.startsWith("AF");
    const f = (t) => {
      const alpha = (0.55 + 0.35 * env(t)) * Math.sin(2 * Math.PI * 20 * t + alphaPhase);
      const blink = frontal ? -2.6 * Math.exp(-(((t - 0.62) / 0.035) ** 2)) : 0;
      return 0.55 * bg(t) + alpha * 0.75 + blink;
    };
    const y0 = 16 + k * 26;
    return svg("g", {},
      svg("text", { x: 4, y: y0 + 3, class: "viz__lbl" }, name),
      svg("g", { class: "viz__scroll", style: `animation-duration:${9 + k}s` },
        svg("path", { d: loop(f, W, 300, y0, 6.5), class: "viz__line" })));
  });
  return screen("eeg", svg("svg", { viewBox: `0 0 ${W} 108`, preserveAspectRatio: "xMinYMid slice" },
    svg("defs", {}, svg("clipPath", { id: "eeg-clip" }, svg("rect", { x: 34, y: 0, width: W - 34, height: 108 }))),
    svg("g", { "clip-path": "url(#eeg-clip)" }, svg("g", { transform: "translate(34 0)" }, rows.map((g) => g.lastChild))),
    rows.map((g) => g.firstChild)),
  el("span", { class: "viz__tag mono" }, "256 Hz"));
}

/** Skin conductance (tonic level with phasic responses: fast rise, slow recovery) and blood volume pulse. */
function wristViz() {
  const W = 300;
  const scr = (t, at, a) => {
    let v = 0;
    for (const shift of [0, 1, -1]) {
      const d = t - at + shift;
      if (d > 0) v += a * (1 - Math.exp(-d / 0.012)) * Math.exp(-d / 0.11);
    }
    return v;
  };
  const tonic = periodic(rng(7), 1, 2, 0);
  const eda = (t) => 0.25 * tonic(t) + scr(t, 0.1, 1.1) + scr(t, 0.43, 0.7) + scr(t, 0.52, 0.5) + scr(t, 0.78, 0.9);
  const bvp = (t) => {
    const p = (t * 7) % 1;
    return Math.exp(-(((p - 0.18) / 0.06) ** 2)) + 0.38 * Math.exp(-(((p - 0.42) / 0.07) ** 2)) - 0.25;
  };
  const edaPath = loop(eda, W, 300, 54, 30);
  return screen("wrist", svg("svg", { viewBox: `0 0 ${W} 108`, preserveAspectRatio: "xMinYMid slice" },
    svg("defs", {},
      svg("linearGradient", { id: "eda-fill", x1: 0, y1: 0, x2: 0, y2: 1 },
        svg("stop", { offset: 0, "stop-color": "currentColor", "stop-opacity": 0.35 }), svg("stop", { offset: 1, "stop-color": "currentColor", "stop-opacity": 0 }))),
    svg("text", { x: 4, y: 12, class: "viz__lbl" }, "EDA"),
    svg("text", { x: 4, y: 82, class: "viz__lbl" }, "BVP"),
    svg("g", { class: "viz__scroll", style: "animation-duration:16s" },
      svg("path", { d: `${edaPath} L${2 * W} 62 L0 62 Z`, fill: "url(#eda-fill)", stroke: "none" }),
      svg("path", { d: edaPath, class: "viz__line" })),
    svg("g", { class: "viz__scroll viz__scroll--pulse", style: "animation-duration:5s" },
      svg("path", { d: loop(bvp, W, 420, 96, 16), class: "viz__line viz__line--thin" }))),
  el("span", { class: "viz__tag mono" }, "4 Hz · 64 Hz"));
}

/** Face and pose landmarks, the kind of features extracted from video; no image is shown or shared. */
function videoViz() {
  const cx = 150; const cy = 44;
  const jaw = Array.from({ length: 17 }, (_, i) => {
    const a = Math.PI * (0.05 + (0.9 * i) / 16);
    return [cx - 27 * Math.cos(a), cy - 6 + 33 * Math.sin(a) * (i > 2 && i < 14 ? 1 : 0.85)];
  });
  const brows = [[-18, -14], [-12, -17], [-6, -16], [6, -16], [12, -17], [18, -14]];
  const eyes = [[-13, -7], [-8, -9], [-4, -7], [-8, -5], [4, -7], [8, -9], [13, -7], [8, -5]];
  const nose = [[0, -6], [0, 0], [0, 5], [-4, 8], [4, 8]];
  const mouth = [[-9, 16], [-4, 14], [0, 15], [4, 14], [9, 16], [4, 19], [0, 20], [-4, 19]];
  const pts = [...jaw, ...[...brows, ...eyes, ...nose, ...mouth].map(([x, y]) => [cx + x, cy + y])];
  const pose = { ls: [104, 98], rs: [196, 98], le: [86, 126], re: [214, 126], neck: [150, 84] };
  const bone = (a, b) => svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: "viz__bone" });
  const corner = (x, y, dx, dy) => svg("path", { d: `M${x} ${y + dy}V${y}H${x + dx}`, class: "viz__box" });
  return screen("video", svg("svg", { viewBox: "0 0 300 108", preserveAspectRatio: "xMidYMid slice" },
    svg("g", { class: "viz__head" },
      bone(pose.neck, pose.ls), bone(pose.neck, pose.rs), bone(pose.ls, pose.le), bone(pose.rs, pose.re), bone([cx, cy + 27], pose.neck),
      Object.values(pose).map(([x, y]) => svg("circle", { cx: x, cy: y, r: 2.6, class: "viz__joint" })),
      pts.map(([x, y]) => svg("circle", { cx: x, cy: y, r: 1.25, class: "viz__pt" }))),
    corner(112, 4, 10, 10), corner(188, 4, -10, 10), corner(112, 84, 10, -10), corner(188, 84, -10, -10),
    svg("rect", { x: 112, y: 4, width: 76, height: 2, class: "viz__scan" })),
  el("div", { class: "viz__bars" }, ["Face", "Gesture", "Posture"].map((label, i) => el("span", {},
    el("i", { style: `--v:${[0.72, 0.38, 0.86][i]}` }), el("b", { class: "mono" }, label)))));
}

/** Answers on rating scales, as given in the built-in questionnaires. */
function surveyViz() {
  const items = [["Focus", 3], ["Difficulty", 1], ["Alertness", 4], ["Engagement", 3]];
  return screen("survey", el("div", { class: "likert" }, items.map(([label, pick], row) => el("div", { class: "likert__row" },
    el("span", { class: "likert__lbl mono" }, label),
    el("span", { class: "likert__scale" }, [0, 1, 2, 3, 4].map((i) => el("i", {
      class: i === pick ? "is-on" : i < pick ? "is-before" : "", style: `--d:${row * 0.35 + i * 0.05}s`,
    })))))),
  el("span", { class: "viz__tag mono" }, "21 items"));
}

export function streamViz(kind) {
  return { eeg: eegViz, eda: wristViz, video: videoViz, survey: surveyViz }[kind]();
}

// --- aligned session timeline ------------------------------------------------------------------

/** The four streams across the seven protocol phases, with survey submissions marking the phase boundaries. */
export function alignedTimeline() {
  const W = 1000;
  const weights = PHASES.map((p) => p.seconds ?? p.width);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const spans = PHASES.map((p, i) => { const x0 = (W * acc) / total; acc += weights[i]; return { p, x0, x1: (W * acc) / total }; });
  const has = (p, stream) => p.records.includes(stream);
  const task = (p) => p.kind === "task1" || p.kind === "task2";

  const eegF = periodic(rng(3), 40, 260, 0.6);
  const edaF = periodic(rng(5), 1, 6, 1);
  const lane = (H, draw) => svg("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", class: "aligned__svg" }, draw(H));

  const eeg = lane(44, (H) => spans.filter((s) => has(s.p, "EEG")).map((s) => {
    const n = Math.round((s.x1 - s.x0) * 1.6); const amp = task(s.p) ? 15 : 11;
    const pts = Array.from({ length: n + 1 }, (_, i) => { const x = s.x0 + ((s.x1 - s.x0 - 4) * i) / n + 2; return [x, H / 2 - amp * eegF(x / W)]; });
    return svg("path", { d: pathOf(pts), class: "aligned__line aligned__line--eeg" });
  }));

  const wrist = lane(44, (H) => spans.filter((s) => has(s.p, "Wrist physiology")).map((s) => {
    const n = 80; const r = rng(Math.round(s.x0) + 11);
    const bumps = task(s.p) ? [0.15, 0.4, 0.62, 0.85].map((a) => a + (r() - 0.5) * 0.08) : [0.5];
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n; const x = s.x0 + 2 + (s.x1 - s.x0 - 4) * t;
      let v = (task(s.p) ? 0.45 : 0.15) + 0.12 * edaF(x / W);
      for (const b of bumps) { const d = t - b; if (d > 0) v += 0.35 * (1 - Math.exp(-d / 0.015)) * Math.exp(-d / 0.12); }
      return [x, H - 6 - v * (H - 14)];
    });
    return svg("path", { d: pathOf(pts), class: "aligned__line aligned__line--eda" });
  }));

  const video = lane(44, (H) => spans.filter((s) => has(s.p, "Video")).flatMap((s) => {
    const r = rng(Math.round(s.x0) + 29); const step = 7; const bars = [];
    for (let x = s.x0 + 4; x < s.x1 - 4; x += step) {
      const h = (task(s.p) ? 0.35 : 0.15) * (H - 8) + r() * (task(s.p) ? 0.55 : 0.3) * (H - 8);
      bars.push(svg("rect", { x, y: H - 4 - h, width: 3, height: h, rx: 1.5, class: "aligned__bar" }));
    }
    return bars;
  }));

  const answers = lane(44, (H) => spans.filter((s) => has(s.p, "Questionnaire")).flatMap((s) => {
    const n = 6; const r = rng(Math.round(s.x0) + 3);
    return Array.from({ length: n }, (_, i) => {
      const x = s.x0 + ((s.x1 - s.x0) * (i + 0.7)) / (n + 0.4);
      return svg("circle", { cx: x, cy: H - 8 - Math.round(r() * 4) * ((H - 16) / 4), r: 4, class: "aligned__dot" });
    });
  }));

  const lanes = [["EEG", "Muse S", eeg], ["Wrist physiology", "EmbracePlus", wrist], ["Video features", "Room camera", video], ["Questionnaires", "Platform", answers]];
  const bands = el("div", { class: "aligned__bands" }, spans.map(({ p }, i) => el("span", {
    class: `aligned__band aligned__band--${p.kind}`, style: `flex-grow:${weights[i]}`,
  })));
  const anchors = el("div", { class: "aligned__anchors" }, spans.slice(0, -1).map((s) => el("i", {
    class: s.p.kind === "survey" ? "is-anchor" : "", style: `left:${(s.x1 / W) * 100}%`,
  })));

  return el("figure", { class: "aligned rv" },
    el("div", { class: "aligned__scroll" }, el("div", { class: "aligned__grid" },
      el("span", {}),
      el("div", { class: "aligned__phases" }, spans.map(({ p }, i) => el("span", { style: `flex-grow:${weights[i]}`, class: `aligned__ph aligned__ph--${p.kind}` },
        el("b", {}, p.short)))),
      lanes.map(([name, device]) => el("div", { class: "aligned__name" }, el("b", {}, name), el("span", { class: "mono" }, device))),
      el("div", { class: "aligned__plot", style: `grid-row: 2 / span ${lanes.length}` },
        bands, anchors, lanes.map(([, , node]) => el("div", { class: "aligned__lane" }, node)),
        el("span", { class: "aligned__playhead", "aria-hidden": "true" })))),
    el("figcaption", { class: "mono" }, "One session, phase by phase · dashed lines: survey submissions anchor the phase boundaries · illustrative, not participant data"));
}
