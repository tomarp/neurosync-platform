# Changelog

## Unreleased

- Website refresh, in line with the sister project SYNAPSE (synapse.ptomar.com):
  - Header: the NEUROSYNC mark and lettering from the master logo (`visuals/logo/neurosync-wordmark.svg`), linked to the
    project page; the Project | Platform switch has two equal segments with line icons and sizes for phones.
  - Project page hero: the project name with the letters of the acronym highlighted, study badges, and a headline and
    summary that state the design (40 adults, lighting assigned between participants, audio in a fixed order).
  - Stacked sections: each section is a card that fills the screen under the header; longer content scrolls inside the
    card, and the covered card narrows and darkens with eased motion as the next one slides over it.
  - Footer: the full logo, Project and Platform links without repetition, and contact links as icon rows (ORCID,
    LinkedIn, Telegram, GitHub; still no e-mail address on the site).
  - New recording: a message under the participant ID and lighting fields says what is missing or malformed, and the
    field is marked; Quick demo still starts at once.
- Publications on the project page list the pre-registered beat-entrainment study (Zenodo, doi:10.5281/zenodo.24889696).
- README in the style of the SYNAPSE platform: tagline and quick links, highlights, screenshots of the website
  (`docs/screenshots/`), the NEUROSYNC session, and related resources.
- Full name: NEUROSYNC experiment platform: multisensory experiments in the browser.
  NEUROSYNC stands for Neurophysiological Synchronization in Multisensory Environments.
- Offline cache renewed so returning browsers load the renamed pages.
- Website redesign: project page with quick access to the protocol, dataset, publications
  and code; research outputs with a Cite (copy) button and the citation on each card; publications;
  an interactive session timeline (red/blue lighting switch); data streams; method; team
  and affiliation (no email address on the site). Sections stack as the page scrolls: a section
  that has been read stays in place and recedes while the next one slides over it. A section
  tracker shows where the reader is (a rail in the left margin with a marker that glides from
  section to section, a floating section menu on phones), and `#/project/<section>`
  links open the page at a section. The header holds only the Project | Platform toggle.
  The platform page has three stacked panels: New recording (setup form with Record
  session and Quick demo; local time and time-of-day stratum, protocol summary, shortcuts,
  a prompt when recordings are unfinished), Recordings (unfinished sessions with Resume,
  finished sessions; every session can be exported until deleted) and Details (protocol
  stages and operating notes). Study sessions and demos open in full
  screen; running sessions have the full-screen control and, in a demo, Exit demo in the
  top-right corner. The data section shows the four streams
  on one session timeline and redrawn, animated stream visuals (illustrative only). Geist and Geist Mono typefaces are self-hosted (SIL OFL 1.1, `fonts/`).
- Demo sessions can be left at any time with Exit demo; leaving discards the demo record.
- neurosync.ptomar.com opens on a NEUROSYNC project page; a header toggle switches between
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
