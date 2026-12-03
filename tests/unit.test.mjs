// Unit tests of the browser-independent modules. Run with: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { validateProtocol, scaleDurations, timedDurationSeconds } from "../app/core/protocol.js";
import { itemOptions, surveyItems, validateSurvey, missingAnswers, answerLabel } from "../app/core/survey.js";
import { timeClusterFor, localHour, parseClock } from "../app/core/time-cluster.js";
import { createRecord, logEvent, recordTrial, recordSurvey, finishRecord } from "../app/core/record.js";
import { csvField, toCSV, buildExports } from "../app/core/export.js";
import { createStore, makeSessionId } from "../app/core/store.js";

const json = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const protocol = json("protocols/neurosync-2025.json");
const surveys = {
  "surveys/pre_experiment.json": json("surveys/pre_experiment.json"),
  "surveys/post_task.json": json("surveys/post_task.json"),
};

function fakeClock(start = Date.UTC(2030, 0, 15, 9, 0, 0)) {
  let now = start; let mono = 1000;
  return { now: () => now, monotonic: () => mono, advance(ms) { now += ms; mono += ms; } };
}

test("the NEUROSYNC 2025 protocol and its surveys are valid", () => {
  assert.deepEqual(validateProtocol(protocol, surveys), []);
  for (const s of Object.values(surveys)) assert.deepEqual(validateSurvey(s), []);
});

test("protocol timings match the study: 150 s acclimation, 300 s baseline, 2 x 10 trials of 60 s", () => {
  const byId = Object.fromEntries(protocol.stages.map((s) => [s.id, s]));
  assert.equal(byId.acclimation.seconds, 150);
  assert.equal(byId.baseline.seconds, 300);
  for (const id of ["task1", "task2"]) {
    assert.equal(byId[id].trials.length, 10);
    assert.equal(byId[id].trialSeconds, 60);
  }
  assert.match(byId.task1.backgroundAudio, /10Hz/);
  assert.match(byId.task2.backgroundAudio, /40Hz/);
  assert.equal(timedDurationSeconds(protocol), 150 + 300 + 600 + 600);
});

test("validateProtocol reports structural errors", () => {
  const bad = structuredClone(protocol);
  bad.stages[1].id = bad.stages[0].id;
  bad.stages[2].type = "unknown";
  bad.stages.pop();
  const errors = validateProtocol(bad, surveys);
  assert.ok(errors.some((e) => e.includes("duplicates")));
  assert.ok(errors.some((e) => e.includes('unknown type "unknown"')));
  assert.ok(errors.some((e) => e.includes('type "end"')));
});

test("scaleDurations shortens timers and trials but never below one second", () => {
  const fast = scaleDurations(protocol, 0.01);
  assert.equal(fast.stages.find((s) => s.id === "acclimation").seconds, 1.5);
  assert.equal(fast.stages.find((s) => s.id === "task1").trialSeconds, 1);
  assert.equal(protocol.stages.find((s) => s.id === "acclimation").seconds, 150, "original unchanged");
});

test("post-task survey reproduces the 21 deployed items with the pipeline's item ids", () => {
  const ids = surveyItems(surveys["surveys/post_task.json"]).map((i) => i.id);
  assert.deepEqual([...ids].sort(), [
    "acoustic_assessment", "acoustic_preference", "acoustic_satisfaction", "air_movement_preference",
    "air_quality_assessment", "air_quality_satisfaction", "cognitive_load", "emotional_arousal",
    "emotional_stability", "emotional_valence", "last_task_alertness", "last_task_difficulty",
    "light_environment_assessment", "light_satisfaction", "lighting_preference", "overall_relaxation_alertness",
    "task_engagement", "task_focus", "thermal_preference", "thermal_satisfaction", "thermal_sensation",
  ]);
});

test("item options for each item type", () => {
  assert.deepEqual(itemOptions({ id: "a", type: "scale", min: 1, max: 3, minLabel: "low", maxLabel: "high" }).map((o) => o.label),
    ["1: low", "2", "3: high"]);
  assert.deepEqual(itemOptions({ id: "b", type: "labelled_scale", labels: ["x", "y"] }), [{ value: "1", label: "1: x" }, { value: "2", label: "2: y" }]);
  const pref = surveyItems(surveys["surveys/post_task.json"]).find((i) => i.id === "acoustic_preference");
  assert.equal(answerLabel(pref, "1"), "Quieter");
  const light = surveyItems(surveys["surveys/post_task.json"]).find((i) => i.id === "lighting_preference");
  assert.equal(answerLabel(light, "-1"), "Brighter", "coded like the analysis pipeline");
});

test("missingAnswers lists unanswered items", () => {
  const s = surveys["surveys/pre_experiment.json"];
  const all = surveyItems(s).map((i) => i.id);
  assert.deepEqual(missingAnswers(s, {}), all);
  assert.deepEqual(missingAnswers(s, Object.fromEntries(all.map((id) => [id, "1"]))), []);
});

test("time-of-day strata follow the protocol's local-time boundaries", () => {
  // Winter dates: Europe/Rome is UTC+1.
  const cases = [
    ["2030-01-15T08:00:00Z", "t1"], // 09:00 local
    ["2030-01-15T10:24:59Z", "t1"], // 11:24:59
    ["2030-01-15T10:25:00Z", "t2"], // 11:25 boundary, start inclusive
    ["2030-01-15T12:52:00Z", "t2"], // 13:52
    ["2030-01-15T13:30:00Z", "t3"], // 14:30
    ["2030-01-15T16:00:00Z", "t4"], // 17:00
    ["2030-07-15T09:30:00Z", "t2"], // summer: UTC+2, 11:30 local
  ];
  for (const [iso, expected] of cases) assert.equal(timeClusterFor(new Date(iso), protocol.session), expected, iso);
  assert.ok(Math.abs(localHour(new Date("2030-01-15T17:30:15Z"), "Europe/Rome") - (18 + 30 / 60 + 15 / 3600)) < 1e-9);
  assert.throws(() => parseClock("25:99"));
});

test("session record: events are numbered and timed from the session start", () => {
  const clock = fakeClock();
  const record = createRecord({ app: { name: "t", version: "0" }, protocol, clock,
    setup: { sessionId: "P01_x", participantId: "P01", condition: "red", timeCluster: "t4", mode: "study" } });
  logEvent(record, clock, "session_start");
  clock.advance(1500.25);
  const e = logEvent(record, clock, "stage_start", { stage: "welcome", detail: { index: 0 } });
  assert.equal(e.seq, 2);
  assert.equal(e.t_ms, 1500.3);
  assert.equal(e.utc, "2030-01-15T09:00:01.500Z");
  recordTrial(record, { stage: "task1", index: 1, id: "verbal_01", stimulus: "a.mp3", response: "2", responseLabel: "x", responseTimeMs: 812, changes: 0, outcome: "timeout" });
  recordSurvey(record, "survey_post_task1", "post_task", { task_focus: "4" }, { task_focus: "4: Moderately focused" }, 61234.6);
  finishRecord(record, clock, "completed");
  assert.equal(record.session.status, "completed");
  assert.equal(record.surveys.survey_post_task1.duration_ms, 61235);
});

test("CSV quoting and export files", () => {
  assert.equal(csvField('a,"b"'), '"a,""b"""');
  assert.equal(csvField({ k: 1 }), '"{""k"":1}"');
  assert.equal(toCSV([{ a: 1, b: "x" }], ["a", "b"]), "a,b\r\n1,x\r\n");
  const clock = fakeClock();
  const record = createRecord({ app: { name: "t", version: "0" }, protocol, clock,
    setup: { sessionId: "P01_x", participantId: "P01", condition: "red", timeCluster: "t4", mode: "study" } });
  logEvent(record, clock, "session_start", { detail: { note: "a,b" } });
  recordSurvey(record, "s1", "post_task", { task_focus: "4" }, { task_focus: "4: Moderately focused" }, 1);
  const files = buildExports(record);
  assert.deepEqual(Object.keys(files).sort(), ["neurosync_P01_x_events.csv", "neurosync_P01_x_session.json", "neurosync_P01_x_surveys.csv", "neurosync_P01_x_trials.csv"]);
  assert.ok(!files["neurosync_P01_x_session.json"].includes("_clock"));
  assert.match(files["neurosync_P01_x_surveys.csv"], /P01_x,P01,red,t4,s1,post_task,task_focus,4,4: Moderately focused/);
});

test("store saves, lists and removes sessions", () => {
  const mem = new Map();
  const storage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k),
    key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; },
  };
  const store = createStore(storage);
  const clock = fakeClock();
  const record = createRecord({ app: { name: "t", version: "0" }, protocol, clock,
    setup: { sessionId: "P02_y", participantId: "P02", condition: "blue", timeCluster: "t1", mode: "study" } });
  store.save(record);
  storage.setItem("unrelated", "x");
  assert.equal(store.list().length, 1);
  assert.equal(store.load("P02_y").session.condition, "blue");
  store.remove("P02_y");
  assert.equal(store.list().length, 0);
  assert.match(makeSessionId("P07", new Date(2030, 0, 15, 11, 33, 16)), /^P07_20300115T113316$/);
});
