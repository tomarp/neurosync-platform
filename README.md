<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="visuals/logo/neurosync-logo-dark.svg">
  <img src="visuals/logo/neurosync-logo-light.svg" alt="NEUROSYNC: Neurophysiological Synchronization in Multisensory Environments" width="520">
</picture>

### Run multisensory experiments in the browser, privately and locally

*NEUROSYNC: Neurophysiological Synchronization in Multisensory Environments*

[![Platform](https://img.shields.io/badge/platform-neurosync.ptomar.com-2fd2ff?style=for-the-badge)](https://neurosync.ptomar.com/#/platform)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.19356073-1682d4?style=for-the-badge)](https://doi.org/10.5281/zenodo.19356073)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge)](LICENSE)

[**Open the platform**](https://neurosync.ptomar.com/#/platform) · [Project page](https://neurosync.ptomar.com) · [Protocol format](docs/protocol-format.md) · [Data format](docs/data-format.md) · [Cite](#citation)

<br>

<img src="docs/screenshots/home.jpg" alt="NEUROSYNC project page" width="900">

</div>

---

The NEUROSYNC experiment platform runs multimodal human-building experiments in a web browser. It guides the participant
through each stage of a session, plays the auditory stimuli, presents the tasks and questionnaires, and keeps a
timestamped record of everything that happens. EEG, physiological and video recordings are made with their own devices;
the record supports aligning them. **No installation, no server, no account, and no participant data leaving the
computer.**

It was built for the NEUROSYNC study at the University of Perugia: forty participants completed verbal and visuospatial
tasks under red or blue ambient lighting with 10 Hz and 40 Hz binaural-beat background audio, while EEG, wrist
physiology, video and questionnaires were recorded on one session timeline. The complete study session is included as a
ready-to-run protocol.

The website [neurosync.ptomar.com](https://neurosync.ptomar.com) has two parts: the **Project** page presents the
NEUROSYNC study, its dataset, protocol, publications and team, and the **Platform** records sessions and runs demos. The
study's analysis code and results are in [tomarp/neurosync-project](https://github.com/tomarp/neurosync-project).

## Highlights

| | |
|---|---|
| **Protocol-driven** | Stages, timings, stimuli and questionnaires are defined in JSON files, so a new study needs a new protocol file, not new code ([protocol format](docs/protocol-format.md)) |
| **Every event recorded** | Every stage, trial, stimulus, response, survey and operator action, with UTC and monotonic millisecond time; exported as JSON plus tidy CSV files ([data format](docs/data-format.md)) |
| **Built-in questionnaires** | The deployed NEUROSYNC entry and post-task surveys, with the item ids used by the analysis pipeline |
| **Session management** | Setup checks the participant ID and suggests the time-of-day stratum from the start time; interrupted sessions can be resumed |
| **Operator control** | Ctrl+Shift+O or the ⋯ button: pause, resume, skip a stage, add a note, abort; every action is logged |
| **Private and offline** | Data stay in the browser until exported; nothing is sent to a server; after the first visit the app also works offline |
| **Quick demo** | Runs the protocol at a tenth of its duration for demonstrations and training; leaving a demo discards its record |

## A look inside

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/platform.jpg" alt="New recording: session setup"><br><sub><b>New recording</b>: participant, lighting condition, stratum and device checklist</sub></td>
    <td width="50%"><img src="docs/screenshots/session.jpg" alt="Session explorer"><br><sub><b>Inside a session</b>: the seven steps of the NEUROSYNC protocol</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/data.jpg" alt="Data streams on one timeline"><br><sub><b>Data</b>: four streams cut into the same protocol phases (illustrative)</sub></td>
    <td width="50%"><img src="docs/screenshots/outputs.jpg" alt="Research outputs with citations"><br><sub><b>Open science</b>: protocol, dataset, software and code, each with its citation</sub></td>
  </tr>
</table>

## The NEUROSYNC session

The included protocol, `protocols/neurosync-2025.json`, is the one used to collect the NEUROSYNC dataset (40 sessions,
red or blue ambient lighting):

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

## Running a session

1. Open https://neurosync.ptomar.com/#/platform (or choose **Platform** in the header), ideally in Chrome, Edge or
   Firefox, with headphones. Sessions open in full screen.
2. Start the recordings on the other devices (EEG, wearable sensors, camera).
3. Enter the participant ID and lighting condition, tick the checklist, and select **Record session** (or **Quick demo**
   to try every stage at ten times speed).
4. At the end, select **Export all files**. Store the files with the session's other recordings, then delete the
   session from the browser.

## Running locally

```bash
python3 -m http.server 8080    # then open http://localhost:8080
```

`?speed=0.05` shortens all timers for testing. `?protocol=protocols/<file>.json` loads another protocol.

## Tests

```bash
node --test tests/unit.test.mjs                                          # logic
npm install && npx playwright install chromium && npx playwright test    # full session in a browser
```

Both run on every pull request.

## Repository layout

| Path | Contents |
|---|---|
| `index.html`, `app/` | The application. `app/core/` holds browser-independent logic; `app/ui/` holds the interface |
| `protocols/`, `surveys/` | Study definitions |
| `auditoryBeats/`, `auditoryText/`, `visuospatial/` | Stimuli: binaural-beat tracks (processed and original masters), spoken statements, visual illusions |
| `visuals/` | Logos (all derived from one master logo; see [visuals/logo/README.md](visuals/logo/README.md)) and images |
| `docs/` | Data format, protocol format, version history, screenshots |
| `tests/` | Unit and end-to-end tests |

## Versions

Version 2.0.0 is a rebuild. The NEUROSYNC data were collected with the earlier static version, archived as v1.x and in
the repository `tomarp/auditory_stimulation`. Programmed timings and stage order are the same in the `neurosync-2025`
protocol. See [docs/version-history.md](docs/version-history.md) and [CHANGELOG.md](CHANGELOG.md).

## Related resources

| Resource | Link |
|---|---|
| Project page | https://neurosync.ptomar.com |
| Software archive (all versions) | https://doi.org/10.5281/zenodo.19356073 (v2.0.0: https://doi.org/10.5281/zenodo.24793961; v1.0.0, used for data collection: https://doi.org/10.5281/zenodo.19356074) |
| Study protocol | https://doi.org/10.17504/protocols.io.rm7vz4e52lx1/v1 |
| Study dataset | https://doi.org/10.5281/zenodo.20733804 |
| Analysis code and results | https://github.com/tomarp/neurosync-project |

## Citation

Cite the software with [CITATION.cff](CITATION.cff) (Zenodo https://doi.org/10.5281/zenodo.19356073), and the study
protocol for the experimental design.

## Licence and acknowledgements

MIT License. Developed at the Environmental Applied Physics Lab at CIRIAF, University of Perugia, within the Marie
Skłodowska-Curie Doctoral Network MuSIC (Horizon Europe, grant agreement No. 101073357). The visual illusion images are
included for research use in the task.
