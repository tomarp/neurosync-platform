// Protocol definitions: validation and time scaling (no DOM).

import { parseClock } from "./time-cluster.js";

export const STAGE_TYPES = ["instructions", "survey", "timer", "trials", "end"];

/**
 * Structural problems in a protocol (empty list = valid).
 * `surveys` maps survey paths to loaded survey definitions, when available.
 */
export function validateProtocol(protocol, surveys = {}) {
  const errors = [];
  if (!protocol || protocol.format !== "neurosync-protocol/1") {
    errors.push('protocol "format" must be "neurosync-protocol/1"');
  }
  if (!protocol?.id) errors.push("protocol has no id");
  const session = protocol?.session;
  if (!session || !Array.isArray(session.conditions) || session.conditions.length === 0) {
    errors.push("protocol defines no session conditions");
  }
  if (session?.participantIdPattern) {
    try { new RegExp(session.participantIdPattern); } catch { errors.push("participantIdPattern is not a valid regular expression"); }
  }
  for (const c of session?.timeClusters ?? []) {
    try {
      if (!(parseClock(c.end) > parseClock(c.start))) errors.push(`time cluster "${c.id}" ends before it starts`);
    } catch (e) {
      errors.push(`time cluster "${c.id}": ${e.message}`);
    }
  }
  const stages = protocol?.stages;
  if (!Array.isArray(stages) || stages.length === 0) {
    errors.push("protocol has no stages");
    return errors;
  }
  const ids = new Set();
  stages.forEach((stage, i) => {
    const where = `stage ${i + 1} ("${stage.id ?? "?"}")`;
    if (!stage.id) errors.push(`${where} has no id`);
    if (ids.has(stage.id)) errors.push(`${where} duplicates an earlier stage id`);
    ids.add(stage.id);
    if (!STAGE_TYPES.includes(stage.type)) errors.push(`${where} has unknown type "${stage.type}"`);
    if (stage.type === "timer" && !(stage.seconds > 0)) errors.push(`${where} needs a positive "seconds"`);
    if (stage.type === "survey") {
      if (!stage.survey) errors.push(`${where} needs a "survey" path`);
      else if (surveys[stage.survey] === null) errors.push(`${where}: survey "${stage.survey}" could not be loaded`);
    }
    if (stage.type === "trials") {
      if (!(stage.trialSeconds > 0)) errors.push(`${where} needs a positive "trialSeconds"`);
      if (!["audio", "image"].includes(stage.stimulus)) errors.push(`${where} needs "stimulus" "audio" or "image"`);
      if (!Array.isArray(stage.trials) || stage.trials.length === 0) errors.push(`${where} has no trials`);
      if (!Array.isArray(stage.options) || stage.options.length < 2) errors.push(`${where} needs at least two response options`);
      const trialIds = new Set();
      for (const t of stage.trials ?? []) {
        if (!t.id || trialIds.has(t.id)) errors.push(`${where} has a missing or duplicate trial id`);
        trialIds.add(t.id);
        if (stage.stimulus === "audio" && !t.audio) errors.push(`${where} trial "${t.id}" has no audio file`);
        if (stage.stimulus === "image" && !t.image) errors.push(`${where} trial "${t.id}" has no image file`);
      }
    }
  });
  if (stages[stages.length - 1].type !== "end") errors.push('the last stage must have type "end"');
  return errors;
}

/** Copy of the protocol with every duration multiplied by `factor` (demo and test runs). */
export function scaleDurations(protocol, factor) {
  const copy = JSON.parse(JSON.stringify(protocol));
  for (const stage of copy.stages) {
    if (stage.type === "timer") stage.seconds = Math.max(1, stage.seconds * factor);
    if (stage.type === "trials") stage.trialSeconds = Math.max(1, stage.trialSeconds * factor);
  }
  return copy;
}

/** Nominal duration of the timed stages, in seconds (participant-paced stages excluded). */
export function timedDurationSeconds(protocol) {
  return protocol.stages.reduce((sum, s) => {
    if (s.type === "timer") return sum + s.seconds;
    if (s.type === "trials") return sum + s.trialSeconds * s.trials.length;
    return sum;
  }, 0);
}
