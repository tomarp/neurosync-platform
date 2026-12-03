# Protocol and survey files

A study is defined by a protocol file in `protocols/` and the survey files it
refers to. The default protocol is `protocols/neurosync-2025.json`. Load
another one with `?protocol=protocols/<file>.json`.

## Protocol (`neurosync-protocol/1`)

```json
{
  "format": "neurosync-protocol/1",
  "id": "my-study",
  "version": "1.0.0",
  "title": "…",
  "session": {
    "participantIdPattern": "^P[0-9]{2}$",
    "participantIdExample": "P01",
    "timezone": "Europe/Rome",
    "conditions": [{ "id": "red", "label": "Red ambient lighting" }],
    "timeClusters": [{ "id": "t1", "label": "Early", "start": "00:00", "end": "11:25" }]
  },
  "stages": [ … ]
}
```

`timeClusters` is optional. When given, the start page suggests the stratum
that contains the local start time (start inclusive, end exclusive, `HH:MM`).

### Stage types

| `type` | Fields | Behaviour |
|---|---|---|
| `instructions` | `title`, `lines`, `buttonLabel` | Shows the lines; the participant continues |
| `survey` | `title`, `survey` (path) | Shows the survey; every question must be answered |
| `timer` | `title`, `text`, `seconds` | Shows a countdown and continues automatically |
| `trials` | `title`, `intro`, `stimulus` (`audio` or `image`), `trialSeconds`, `options`, `trials`, optional `backgroundAudio` | Intro screen, then each trial for exactly `trialSeconds` with a choice among `options` (mouse or number keys). Background audio loops for the whole block |
| `end` | `title`, `text` | Ends the session and offers the export |

Each trial has an `id`, plus `audio` (audio stimuli) or `image` and an optional
`prompt` (image stimuli).

## Survey (`neurosync-survey/1`)

```json
{
  "format": "neurosync-survey/1",
  "id": "post_task",
  "title": "…",
  "sections": [{ "title": "…", "items": [ … ] }]
}
```

| Item `type` | Fields | Stored value |
|---|---|---|
| `labelled_scale` | `labels` (one per point) | 1 to N |
| `scale` | `min`, `max`, optional `minLabel`, `maxLabel` | the chosen number |
| `choice` | `options`: `[{ "value", "label" }]` | the option's `value` |

The app checks every protocol and survey when it loads, and lists any
problems instead of starting.

## Testing a protocol quickly

`?speed=0.05` runs every timer and trial at 5% of its duration (minimum
1 second). The factor is recorded in the session record, so shortened sessions
can always be told apart from real ones.
