// Runs a session: renders each stage, keeps time, records everything in the session record.

import { el, mount, formatSeconds } from "./dom.js";
import { logEvent, recordTrial, recordSurvey, finishRecord } from "../core/record.js";
import { surveyItems, itemOptions, missingAnswers, answerLabel } from "../core/survey.js";

/** A pausable countdown driven by the monotonic clock. */
class Countdown {
  constructor(seconds, clock, onTick, onDone) {
    Object.assign(this, { seconds, clock, onTick, onDone });
    this.elapsedBefore = 0;
    this.running = false;
    this.done = false;
  }
  start() {
    this.startedAt = this.clock.monotonic();
    this.running = true;
    this.interval = setInterval(() => this.tick(), 100);
    this.tick();
  }
  elapsedMs() {
    return this.elapsedBefore + (this.running ? this.clock.monotonic() - this.startedAt : 0);
  }
  tick() {
    if (this.done) return;
    const remaining = this.seconds * 1000 - this.elapsedMs();
    this.onTick(Math.max(0, remaining) / 1000);
    if (remaining <= 0) {
      this.stop();
      this.onDone();
    }
  }
  pause() {
    if (!this.running) return;
    this.elapsedBefore = this.elapsedMs();
    this.running = false;
  }
  resume() {
    if (this.running || this.done) return;
    this.startedAt = this.clock.monotonic();
    this.running = true;
  }
  stop() {
    this.done = true;
    this.running = false;
    clearInterval(this.interval);
  }
}

function timerRing() {
  const text = el("div", { class: "timer__text", "aria-live": "off" }, "0:00");
  const ring = el("div", { class: "timer", role: "timer" }, text);
  return {
    node: ring,
    update(remaining, total) {
      text.textContent = formatSeconds(remaining);
      ring.style.setProperty("--progress", String(total > 0 ? 1 - remaining / total : 1));
    },
  };
}

export class SessionRunner {
  constructor({ root, record, protocol, surveys, clock, save, onFinish }) {
    Object.assign(this, { root, record, protocol, surveys, clock, save, onFinish });
    this.paused = false;
    this.countdown = null;
    this.audio = [];
    this.keyHandler = null;
    this.stageStartedAt = 0;
  }

  // --- bookkeeping --------------------------------------------------------------------------

  get stage() {
    return this.protocol.stages[this.index];
  }

  log(type, detail = {}) {
    logEvent(this.record, this.clock, type, { stage: this.stage?.id ?? "", detail });
    this.save(this.record);
  }

  cleanupStage() {
    if (this.countdown) this.countdown.stop();
    this.countdown = null;
    for (const a of this.audio) a.pause();
    this.audio = [];
    if (this.keyHandler) document.removeEventListener("keydown", this.keyHandler);
    this.keyHandler = null;
  }

  frame(content, { timer = null, subtitle = "" } = {}) {
    const stages = this.protocol.stages;
    mount(this.root,
      el("header", { class: "stage-head" },
        el("p", { class: "stage-head__progress" }, `Stage ${this.index + 1} of ${stages.length}`),
        el("div", { class: "progress-bar", "aria-hidden": "true" },
          el("span", { style: `width:${(100 * this.index) / (stages.length - 1)}%` })),
        el("h1", {}, this.stage.title ?? this.stage.id),
        subtitle ? el("p", { class: "stage-head__subtitle" }, subtitle) : null),
      timer,
      el("section", { class: "stage-body" }, content));
  }

  // --- flow ---------------------------------------------------------------------------------

  start(fromIndex = 0, resumed = false) {
    this.log(resumed ? "session_resume" : "session_start", {
      protocol: this.protocol.id, protocolVersion: this.protocol.version, fromStage: fromIndex,
    });
    this.runStage(fromIndex);
  }

  runStage(index) {
    this.cleanupStage();
    this.index = index;
    this.record.position.stageIndex = index;
    this.stageStartedAt = this.clock.monotonic();
    const stage = this.stage;
    this.log("stage_start", { index, type: stage.type });
    const render = {
      instructions: () => this.renderInstructions(stage),
      survey: () => this.renderSurvey(stage),
      timer: () => this.renderTimer(stage),
      trials: () => this.renderTrialsIntro(stage),
      end: () => this.renderEnd(stage),
    }[stage.type];
    render();
  }

  endStage(outcome = "completed") {
    this.cleanupStage();
    this.log("stage_end", { outcome, duration_ms: Math.round(this.clock.monotonic() - this.stageStartedAt) });
    this.runStage(this.index + 1);
  }

  // --- stage renderers ----------------------------------------------------------------------

  renderInstructions(stage) {
    this.frame([
      el("ul", { class: "instruction-list" }, (stage.lines ?? []).map((line) => el("li", {}, line))),
      el("button", { class: "button button--primary", type: "button", onclick: () => this.endStage() }, stage.buttonLabel ?? "Continue"),
    ]);
  }

  renderTimer(stage) {
    const ring = timerRing();
    this.frame(el("p", { class: "lead" }, stage.text ?? ""), { timer: ring.node });
    this.countdown = new Countdown(stage.seconds, this.clock,
      (remaining) => ring.update(remaining, stage.seconds),
      () => this.endStage());
    this.countdown.start();
    if (this.paused) this.countdown.pause();
  }

  renderSurvey(stage) {
    const survey = this.surveys[stage.survey];
    const answers = {};
    const items = surveyItems(survey);
    const opened = this.clock.monotonic();
    const error = el("p", { class: "form-error", role: "alert" });
    const form = el("form", { class: "survey", novalidate: true });

    survey.sections.forEach((section) => {
      const fieldsets = section.items.map((item) => {
        const options = itemOptions(item);
        return el("fieldset", { class: "survey-item", dataset: { item: item.id } },
          el("legend", {}, item.text),
          el("div", { class: `options${options.length > 5 ? " options--scale" : ""}` },
            options.map((opt) => el("label", { class: "option" },
              el("input", {
                type: "radio", name: item.id, value: opt.value,
                onchange: () => { answers[item.id] = opt.value; },
              }),
              el("span", {}, opt.label)))));
      });
      form.append(el("section", { class: "survey-section" }, el("h2", {}, section.title), fieldsets));
    });

    form.append(error, el("button", { class: "button button--primary", type: "submit" }, "Submit answers"));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const missing = missingAnswers(survey, answers);
      form.querySelectorAll(".survey-item").forEach((f) => f.classList.toggle("is-missing", missing.includes(f.dataset.item)));
      if (missing.length) {
        error.textContent = `Please answer all questions (${missing.length} remaining).`;
        form.querySelector(".is-missing")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      const labels = Object.fromEntries(items.map((item) => [item.id, answerLabel(item, answers[item.id])]));
      this.log("survey_submit", { survey: survey.id, n_items: items.length });
      recordSurvey(this.record, stage.id, survey.id, answers, labels, this.clock.monotonic() - opened);
      this.save(this.record);
      this.endStage();
    });
    this.frame([survey.intro ? el("p", { class: "lead" }, survey.intro) : null, form]);
  }

  renderTrialsIntro(stage) {
    this.frame([
      el("p", { class: "lead" }, stage.intro ?? ""),
      el("p", { class: "note" }, `${stage.trials.length} items, ${stage.trialSeconds} seconds each. Respond with the mouse or the number keys.`),
      el("button", {
        class: "button button--primary", type: "button",
        onclick: () => {
          if (stage.backgroundAudio) {
            const bg = new Audio(stage.backgroundAudio);
            bg.loop = true;
            bg.addEventListener("error", () => this.log("audio_error", { role: "background", src: stage.backgroundAudio }));
            bg.play().then(
              () => this.log("audio_start", { role: "background", src: stage.backgroundAudio }),
              (err) => this.log("audio_error", { role: "background", src: stage.backgroundAudio, message: String(err) }));
            this.background = bg;
          }
          this.runTrial(stage, 0);
        },
      }, `Begin ${stage.title.toLowerCase()}`),
    ]);
  }

  runTrial(stage, k) {
    if (this.countdown) this.countdown.stop();
    for (const a of this.audio) a.pause();
    this.audio = [];
    const trial = stage.trials[k];
    const started = this.clock.monotonic();
    const state = { response: "", label: "", rt: "", changes: 0 };
    this.log("trial_start", { trial: trial.id, index: k + 1 });

    let stimulus;
    if (stage.stimulus === "audio") {
      const audio = new Audio(trial.audio);
      audio.addEventListener("ended", () => this.log("audio_end", { role: "stimulus", trial: trial.id }));
      audio.play().then(
        () => this.log("audio_start", { role: "stimulus", trial: trial.id, src: trial.audio }),
        (err) => this.log("audio_error", { role: "stimulus", trial: trial.id, message: String(err) }));
      this.audio.push(audio);
      stimulus = el("div", { class: "stimulus stimulus--audio" },
        el("p", {}, "Listen to the statement."),
        el("button", { class: "button", type: "button", onclick: () => { audio.currentTime = 0; audio.play(); this.log("audio_replay", { trial: trial.id }); } }, "Replay"));
    } else {
      stimulus = el("figure", { class: "stimulus stimulus--image" },
        el("img", {
          src: trial.image, alt: trial.prompt ?? "",
          onload: () => this.log("image_shown", { trial: trial.id, src: trial.image }),
          onerror: () => this.log("image_error", { trial: trial.id, src: trial.image }),
        }),
        trial.prompt ? el("figcaption", {}, trial.prompt) : null);
    }

    const choose = (i) => {
      const value = String(i + 1);
      if (state.response === value) return;
      state.changes += state.response ? 1 : 0;
      state.response = value;
      state.label = stage.options[i];
      state.rt = Math.round(this.clock.monotonic() - started);
      optionsNode.querySelectorAll("input").forEach((input, j) => { input.checked = j === i; });
      this.log("response", { trial: trial.id, value, rt_ms: state.rt });
    };
    const optionsNode = el("div", { class: "options" },
      stage.options.map((text, i) => el("label", { class: "option" },
        el("input", { type: "radio", name: `trial-${trial.id}`, value: String(i + 1), onchange: () => choose(i) }),
        el("span", {}, `${i + 1}. ${text}`))));
    this.keyHandler = (event) => {
      const i = Number(event.key) - 1;
      if (!this.paused && Number.isInteger(i) && i >= 0 && i < stage.options.length) choose(i);
    };
    document.addEventListener("keydown", this.keyHandler);

    const finishTrial = (outcome) => {
      recordTrial(this.record, {
        stage: stage.id, index: k + 1, id: trial.id, stimulus: trial.audio ?? trial.image,
        response: state.response, responseLabel: state.label, responseTimeMs: state.rt,
        changes: state.changes, outcome: state.response ? outcome : (outcome === "timeout" ? "no_response" : outcome),
      });
      this.log("trial_end", { trial: trial.id, outcome, responded: Boolean(state.response) });
      if (this.keyHandler) document.removeEventListener("keydown", this.keyHandler);
      this.keyHandler = null;
      if (k + 1 < stage.trials.length) this.runTrial(stage, k + 1);
      else {
        if (this.background) {
          this.background.pause();
          this.log("audio_stop", { role: "background" });
          this.background = null;
        }
        this.endStage();
      }
    };

    const ring = timerRing();
    this.frame([
      stimulus, optionsNode,
      el("button", { class: "button button--quiet", type: "button", onclick: () => { this.countdown.stop(); finishTrial("skipped"); } }, "Skip item"),
    ], { timer: ring.node, subtitle: `Item ${k + 1} of ${stage.trials.length}` });
    this.countdown = new Countdown(stage.trialSeconds, this.clock,
      (remaining) => ring.update(remaining, stage.trialSeconds), () => finishTrial("timeout"));
    this.countdown.start();
    if (this.paused) this.pause(true);
  }

  renderEnd(stage) {
    this.log("session_end", {});
    finishRecord(this.record, this.clock, "completed");
    this.save(this.record);
    this.frame(el("p", { class: "lead" }, stage.text ?? "Session complete."));
    this.onFinish(this.record);
  }

  // --- operator actions ---------------------------------------------------------------------

  pause(silent = false) {
    this.paused = true;
    this.countdown?.pause();
    for (const a of [...this.audio, this.background].filter(Boolean)) a.pause();
    if (!silent) this.log("operator_pause", {});
    this.root.classList.add("is-paused");
  }

  resume() {
    this.paused = false;
    this.countdown?.resume();
    this.background?.play().catch(() => {});
    this.log("operator_resume", {});
    this.root.classList.remove("is-paused");
  }

  skipStage() {
    if (this.stage.type === "end") return;
    this.log("operator_skip", { stage_type: this.stage.type });
    if (this.background) {
      this.background.pause();
      this.log("audio_stop", { role: "background" });
      this.background = null;
    }
    this.paused = false;
    this.root.classList.remove("is-paused");
    this.endStage("skipped");
  }

  note(text) {
    this.record.notes.push({ utc: new Date(this.clock.now()).toISOString(), stage: this.stage?.id ?? "", text });
    this.log("operator_note", { text });
  }

  abort() {
    this.cleanupStage();
    this.background?.pause();
    this.log("session_abort", {});
    finishRecord(this.record, this.clock, "aborted");
    this.save(this.record);
    this.onFinish(this.record);
  }
}
