# Session data format

Each session produces one record (format `neurosync-session/1`). It is saved
in the browser's local storage and can be exported as four files, named after
the session id (`<participant>_<YYYYMMDDTHHMMSS>`, local start time):

| File | Contents |
|---|---|
| `neurosync_<session>_session.json` | The complete record: app and protocol version, session setup, environment, events, trials, surveys, operator notes |
| `neurosync_<session>_events.csv` | One row per event |
| `neurosync_<session>_trials.csv` | One row per task trial |
| `neurosync_<session>_surveys.csv` | One row per survey answer |

Every CSV starts with `session_id, participant_id, condition, time_cluster`.

## Events

| Column | Meaning |
|---|---|
| `seq` | Event number, starting at 1 |
| `utc` | Wall-clock time (ISO 8601, UTC, milliseconds) |
| `t_ms` | Milliseconds since the session started, from the browser's monotonic clock (`performance.now`). Use this for intervals: it doesn't jump when the system clock is adjusted |
| `stage` | Stage id from the protocol |
| `type` | Event type, listed below |
| `detail` | JSON with event-specific fields |

| Event type | When |
|---|---|
| `setup` | Session created; `detail.checklist` holds the readiness checklist |
| `session_start`, `session_resume`, `session_end`, `session_abort` | Session life cycle |
| `stage_start`, `stage_end` | Each stage; `stage_end.detail` has `outcome` (completed or skipped) and `duration_ms` |
| `trial_start`, `trial_end` | Each task item; `trial_end.detail.outcome` is timeout or skipped |
| `response` | A response choice; `detail.value`, `detail.rt_ms` (from trial start) |
| `audio_start`, `audio_end`, `audio_stop`, `audio_replay`, `audio_error` | Stimulus and background audio |
| `image_shown`, `image_error` | Visual stimuli |
| `survey_submit` | A survey was completed |
| `operator_pause`, `operator_resume`, `operator_skip`, `operator_note` | Operator actions |
| `visibility`, `fullscreen` | The page was hidden or shown, or fullscreen changed |

To align with physiological, EEG and video recordings, use `utc` for the
first common time point and `t_ms` for everything after it.

## Trials

`stage, trial_index, trial_id, stimulus, response_value, response_label, response_time_ms, n_changes, outcome`

The response is the last option chosen before the item ended.
`response_time_ms` is measured to that choice. `n_changes` counts changes of
mind. `outcome` is `timeout` (the item ran its full time), `no_response`, or
`skipped`.

## Surveys

`stage, survey, item_id, value, label, submitted_at`

Item ids and value codes match the NEUROSYNC analysis pipeline. Scale items
are 1 to N. Preference items are coded −1, 0 and 1: cooler, less air movement,
brighter and louder are −1; warmer, more air movement, dimmer and quieter
are +1.

## Privacy

Records stay in the browser until exported; nothing is sent to a server.
They contain the participant code and the survey answers, including the
health-screening items, so treat exported files as research data. Delete
sessions from the browser after exporting them, using **Delete** on the start
page.
