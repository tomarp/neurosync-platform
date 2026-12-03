// The session record: everything a session produces, with a timestamped event log (no DOM).

export const RECORD_FORMAT = "neurosync-session/1";

/**
 * Create a new session record.
 * `clock` supplies `now()` (milliseconds since the Unix epoch) and `monotonic()` (milliseconds,
 * monotonic, e.g. performance.now()); both are injectable for testing.
 */
export function createRecord({ app, protocol, setup, clock, environment = {} }) {
  const startedMonotonic = clock.monotonic();
  return {
    format: RECORD_FORMAT,
    app: { name: app.name, version: app.version },
    protocol: { id: protocol.id, version: protocol.version, title: protocol.title },
    session: {
      sessionId: setup.sessionId,
      participantId: setup.participantId,
      condition: setup.condition,
      timeCluster: setup.timeCluster,
      mode: setup.mode,
      operator: setup.operator ?? "",
      startedAt: new Date(clock.now()).toISOString(),
      endedAt: null,
      status: "running",
      timezone: protocol.session?.timezone ?? "",
    },
    environment,
    position: { stageIndex: 0 },
    events: [],
    trials: [],
    surveys: {},
    notes: [],
    _clock: { startedMonotonic },
  };
}

/** Append an event. Returns the event. */
export function logEvent(record, clock, type, { stage = "", detail = {} } = {}) {
  const event = {
    seq: record.events.length + 1,
    utc: new Date(clock.now()).toISOString(),
    t_ms: Math.round((clock.monotonic() - record._clock.startedMonotonic) * 10) / 10,
    stage,
    type,
    detail,
  };
  record.events.push(event);
  return event;
}

/** Store the outcome of one trial. */
export function recordTrial(record, trial) {
  record.trials.push({
    stage: trial.stage,
    trial_index: trial.index,
    trial_id: trial.id,
    stimulus: trial.stimulus,
    response_value: trial.response ?? "",
    response_label: trial.responseLabel ?? "",
    response_time_ms: trial.responseTimeMs ?? "",
    n_changes: trial.changes ?? 0,
    outcome: trial.outcome,
  });
}

/** Store a submitted survey. */
export function recordSurvey(record, stageId, surveyId, answers, labels, durationMs) {
  record.surveys[stageId] = {
    survey: surveyId,
    submittedAt: record.events.at(-1)?.utc ?? "",
    duration_ms: Math.round(durationMs),
    answers: { ...answers },
    labels: { ...labels },
  };
}

/** Mark the session as finished ("completed" or "aborted"). */
export function finishRecord(record, clock, status) {
  record.session.status = status;
  record.session.endedAt = new Date(clock.now()).toISOString();
}
