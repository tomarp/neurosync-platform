# Changelog

## Unreleased

- Full name: NEUROSYNC experiment platform: multisensory experiments in the browser.
  NEUROSYNC stands for Neurophysiological Synchronization in Multisensory Environments.
- Offline cache renewed so returning browsers load the renamed pages.
- Website redesign: project page with an interactive session timeline (red/blue lighting
  switch), data streams, research outputs, method, people and citations; platform page with
  features, how it works, the session console and a developer section. Geist and Geist Mono
  typefaces are self-hosted (SIL OFL 1.1, `fonts/`).
- neurosync.ptomar.com opens on a NEUROSYNC project page (study design, measurements,
  research outputs, studies, people, citations); a header toggle switches between
  Project and Platform, and the platform is at `#/platform`. Addresses with platform
  parameters (`?protocol=`, `?speed=`) still open the platform.
- Footer with affiliation, contact, partner logos (University of Perugia, MuSIC, MSCA,
  EU) and the funding statement.
- New NEUROSYNC logo: refined symbol, outlined wordmark with the full name, dark and
  light versions, PNG and maskable app icons, and a social preview image.

## 2.0.0 (2026-12)

A rebuild of the platform as a single-page application that records sessions.

### Added
- Protocol files (`protocols/`) define stages, timings, stimuli and surveys.
  `neurosync-2025.json` encodes the NEUROSYNC data-collection protocol.
- Built-in questionnaires (`surveys/`) reproducing the deployed NEUROSYNC entry
  and post-task surveys, with complete response scales and the analysis
  pipeline's item ids.
- A session record logging stages, trials, stimuli, responses, surveys and
  operator actions, with UTC and monotonic time. It can be exported as JSON
  and CSV.
- Session setup with participant-ID validation, condition, automatic
  time-of-day stratum, readiness checklist and resume after reload.
- An operator panel: pause, resume, skip, note, abort.
- Demo mode, a `?speed=` factor for testing, offline support and a web app
  manifest.
- Unit tests and an end-to-end browser test, run in CI.

### Changed
- The live site moved to https://neurosync.ptomar.com.
- The Google Forms surveys are replaced by built-in surveys. Responses are now
  stored with the session.

### Removed
- The v1 page-per-stage files. They remain available at tags `v1.0.0` and
  `v1.1.0`.

## 1.1.0 (2026-03-31)
- Public release of the static page sequence, with timings in
  `experiment-config.js` (acclimation 150 s, baseline 300 s, 60 s per task
  item).

## 1.0.0 (2026-03-31)
- Initial archived release. Zenodo: https://doi.org/10.5281/zenodo.19356074.
