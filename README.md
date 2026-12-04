<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="visuals/logo/neurosync-logo-dark.svg">
  <img src="visuals/logo/neurosync-logo-light.svg" alt="NEUROSYNC: Neurophysiological Synchronization in Multisensory Environments" width="560">
</picture>

# NEUROSYNC experiment platform

### Multisensory experiments in the browser

[![Live](https://img.shields.io/badge/live-neurosync.ptomar.com-2fd2ff)](https://neurosync.ptomar.com)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.19356073-1682d4)](https://doi.org/10.5281/zenodo.19356073)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)

</div>

The NEUROSYNC experiment platform runs multimodal human-building experiments in a web browser.
It guides the participant through each stage of a session, plays the auditory
stimuli, presents the tasks and questionnaires, and keeps a timestamped record
of everything that happens. Physiological, EEG and video recordings are made
with their own devices; the record supports aligning them.

- **Website:** https://neurosync.ptomar.com (project page) · platform: https://neurosync.ptomar.com/#/platform
- **Software archive (all versions):** https://doi.org/10.5281/zenodo.19356073
  (v2.0.0: https://doi.org/10.5281/zenodo.24793961; v1.0.0, used for data collection: https://doi.org/10.5281/zenodo.19356074)
- **Study protocol:** https://doi.org/10.17504/protocols.io.rm7vz4e52lx1/v1
- **Study dataset:** https://doi.org/10.5281/zenodo.20733804
- **Analysis code and results:** https://github.com/tomarp/neurosync-project

## The NEUROSYNC session

The included protocol, `protocols/neurosync-2025.json`, is the one used to
collect the NEUROSYNC dataset (40 sessions, February–March 2025, red or blue
ambient lighting):

| # | Stage | Duration |
|---|---|---|
| 1 | Welcome and instructions | self-paced |
| 2 | Entry survey | self-paced |
| 3 | Acclimation | 150 s |
| 4 | Eyes-open resting baseline | 300 s |
| 5 | Verbal-semantic task, 10 Hz binaural-beat background audio | 10 items × 60 s |
| 6 | Post-task survey 1 | self-paced |
| 7 | Visuospatial task, 40 Hz binaural-beat background audio | 10 items × 60 s |
| 8 | Post-task survey 2 | self-paced |
| 9 | Session complete | — |

## Features

- **Protocol-driven.** Stages, timings, stimuli and questionnaires are defined
  in JSON files, so a new study needs a new protocol file, not new code (see
  [docs/protocol-format.md](docs/protocol-format.md)).
- **Records every session.** It logs every stage, trial, stimulus, response,
  survey and operator action, with UTC and monotonic millisecond time. The
  record is exported as JSON plus tidy CSV files (see
  [docs/data-format.md](docs/data-format.md)).
- **Built-in questionnaires.** They reproduce the deployed NEUROSYNC entry and
  post-task surveys, with the item ids used by the analysis pipeline.
- **Session management.** Setup checks the participant ID and suggests the
  time-of-day stratum from the start time. An interrupted session can be
  resumed.
- **Operator panel** (Ctrl+Shift+O or the ⋯ button): pause, resume, skip a
  stage, add a note, abort. Every action is logged.
- **Private and offline.** Data stay in the browser until exported; nothing is
  sent to a server. After the first visit the app also works offline.
- **Demo mode.** It runs the protocol at a tenth of its duration, for
  demonstrations and training.

## Running a session

1. Open https://neurosync.ptomar.com/#/platform (or choose **Platform** in the header), ideally in Chrome, Edge or Firefox,
   full screen, with headphones.
2. Start the recordings on the other devices (EEG, wearable sensors, camera).
3. Enter the participant ID and lighting condition, tick the checklist, and
   select **Record session** (or **Quick demo** to try every stage at ten times speed).
4. At the end, select **Export all files**. Store the four files with the
   session's other recordings, then delete the session from the browser.

## Running locally

```bash
python3 -m http.server 8080    # then open http://localhost:8080
```

`?speed=0.05` shortens all timers for testing. `?protocol=protocols/<file>.json`
loads another protocol.

## Tests

```bash
node --test tests/unit.test.mjs                                   # logic
npm install && npx playwright install chromium && npx playwright test   # full session in a browser
```

Both run on every pull request.

## Repository layout

| Path | Contents |
|---|---|
| `index.html`, `app/` | The application. `app/core/` holds browser-independent logic; `app/ui/` holds the interface |
| `protocols/`, `surveys/` | Study definitions |
| `auditoryBeats/`, `auditoryText/`, `visuospatial/` | Stimuli: binaural-beat tracks (processed and original masters), spoken statements, visual illusions |
| `visuals/` | Logos and images |
| `docs/` | Data format, protocol format, version history |
| `tests/` | Unit and end-to-end tests |

## Versions

Version 2.0.0 is a rebuild. The NEUROSYNC data were collected with the earlier
static version, archived as v1.x and in the repository
`tomarp/auditory_stimulation`. Programmed timings and stage order are the same
in the `neurosync-2025` protocol. See
[docs/version-history.md](docs/version-history.md) and
[CHANGELOG.md](CHANGELOG.md).

## Citation

Cite the software with [CITATION.cff](CITATION.cff) (Zenodo
https://doi.org/10.5281/zenodo.19356073), and the study protocol for the
experimental design.

## License and acknowledgements

MIT License. Developed at the Environmental Applied Physics Laboratory
(CIRIAF), University of Perugia, within the Marie Skłodowska-Curie Doctoral
Network MuSIC (Horizon Europe, grant agreement 101073357). The visual illusion
images are included for research use in the task.
