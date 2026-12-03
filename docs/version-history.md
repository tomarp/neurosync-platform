# Version history

## Version used for data collection (February–March 2025)

The NEUROSYNC sessions (40 sessions, February–March 2025) were run with an
earlier static web version of the platform. That version is preserved in the
public repository
[tomarp/auditory_stimulation](https://github.com/tomarp/auditory_stimulation):

- **Before 1 March 2025:** the version used for the first sessions is not
  under version control. The repository then held only the protocol and the
  survey drafts.
- **From 1 March 2025:** the platform pages are committed, with later updates
  on 5–11 March 2025.

Programmed timings in the committed study-period versions:

| Stage | Programmed duration |
|---|---|
| Acclimation | 160 s in the commits of 5–7 March 2025; 150 s from 10 March 2025 |
| Eyes-open resting baseline | 300 s |
| Task items (both blocks) | 60 s per item, 10 items per block |

Session timestamps in the dataset match these timings. The interval from the
entry-survey submission to the first post-task survey submission has a median
of 19.5 minutes, which fits an acclimation of about 150 s and not 300 s. The
5-minute acclimation in the original planning document was not used.

Surveys were presented through embedded Google Forms. The deployed
questionnaires differ from the planning instruments in a few items; see the
`surveys/` folder and the NEUROSYNC analysis repository's `docs/instruments/`.

## Releases of this repository

| Version | Date | Zenodo | Contents |
|---|---|---|---|
| v1.0.0 | 2026-03-31 | [10.5281/zenodo.19356074](https://doi.org/10.5281/zenodo.19356074) | The study-period static pages, restructured in 2026 with timings in one configuration file (acclimation 150 s), plus release documents |
| v1.1.0 | 2026-03-31 | not archived separately | The same pages with the release documents removed from the repository |
| v2.0.0 | 2026-12 | new version of [10.5281/zenodo.19356073](https://doi.org/10.5281/zenodo.19356073) | Single-page application that also records sessions (this version) |

The concept DOI [10.5281/zenodo.19356073](https://doi.org/10.5281/zenodo.19356073)
always resolves to the latest archived version. To reproduce the study
procedure, use the v1.x pages (git tags `v1.0.0`, `v1.1.0`) or the
`neurosync-2025` protocol file, which encodes the same stages and timings.

## What changed in 2.0.0

| Area | v1.x | v2.0.0 |
|---|---|---|
| Structure | One HTML page per stage, timings in code | One application; stages, timings and stimuli in a protocol file |
| Surveys | Embedded Google Forms | Built-in surveys stored with the session; same items as deployed, with full scales |
| Records | None; responses were not stored | Timestamped event log, trial responses and survey answers, exported as JSON and CSV |
| Session handling | Manual | Setup with validation, automatic time-of-day stratum, resume after reload |
| Operator | None | Pause, resume, skip, notes and abort, all logged |
| Deployment | Online only | Works offline after the first visit |
| Quality | Manual checks | Unit tests and an end-to-end browser test in CI |
