// Exports of a session record: one JSON file and three tidy CSV tables (no DOM).

/** Quote one CSV field (RFC 4180). */
export function csvField(value) {
  if (value === null || value === undefined) return "";
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV text from rows of objects and an ordered list of columns. */
export function toCSV(rows, columns) {
  const lines = [columns.join(",")];
  for (const row of rows) lines.push(columns.map((c) => csvField(row[c])).join(","));
  return lines.join("\r\n") + "\r\n";
}

/** The record without internal fields, as stored in session.json. */
export function publicRecord(record) {
  const { _clock, ...rest } = record;
  return rest;
}

function sessionColumns(record) {
  const s = record.session;
  return { session_id: s.sessionId, participant_id: s.participantId, condition: s.condition, time_cluster: s.timeCluster };
}

/** All export files of a record: { filename: text }. */
export function buildExports(record) {
  const base = sessionColumns(record);
  const stem = `neurosync_${record.session.sessionId}`;

  const events = record.events.map((e) => ({ ...base, ...e, detail: e.detail }));
  const trials = record.trials.map((t) => ({ ...base, ...t }));
  const surveys = [];
  for (const [stage, s] of Object.entries(record.surveys)) {
    for (const [item, value] of Object.entries(s.answers)) {
      surveys.push({ ...base, stage, survey: s.survey, item_id: item, value, label: s.labels[item] ?? "", submitted_at: s.submittedAt });
    }
  }

  return {
    [`${stem}_session.json`]: JSON.stringify(publicRecord(record), null, 2) + "\n",
    [`${stem}_events.csv`]: toCSV(events, ["session_id", "participant_id", "condition", "time_cluster", "seq", "utc", "t_ms", "stage", "type", "detail"]),
    [`${stem}_trials.csv`]: toCSV(trials, ["session_id", "participant_id", "condition", "time_cluster", "stage", "trial_index", "trial_id", "stimulus", "response_value", "response_label", "response_time_ms", "n_changes", "outcome"]),
    [`${stem}_surveys.csv`]: toCSV(surveys, ["session_id", "participant_id", "condition", "time_cluster", "stage", "survey", "item_id", "value", "label", "submitted_at"]),
  };
}
