// Project information shown on the project page, the platform page and the footer.
// Keep in line with CITATION.cff, .zenodo.json and the NEUROSYNC project repository.

export const PROJECT = "NEUROSYNC";
export const PROJECT_FULL = "Neurophysiological Synchronization in Multisensory Environments";

export const AUTHOR = {
  name: "Puneet Tomar",
  affiliation: "Environmental Applied Physics Lab at CIRIAF, Department of Engineering, University of Perugia, Italy",
  orcid: "0000-0002-5168-5471",
  email: "puneet.tomar@unipg.it",
  github: "https://github.com/tomarp",
  linkedin: "https://www.linkedin.com/in/tomarp/",
};

export const PEOPLE = [
  { name: "Puneet Tomar", role: "Study design, data collection, analysis and software", orcid: "0000-0002-5168-5471" },
  { name: "Anna Laura Pisello", role: "Supervision, project administration and funding acquisition", orcid: "0000-0002-4527-6444" },
];

export const LINKS = {
  protocol: "https://doi.org/10.17504/protocols.io.rm7vz4e52lx1/v1",
  dataset: "https://doi.org/10.5281/zenodo.20733804",
  software: "https://doi.org/10.5281/zenodo.19356073",
  softwareStudyVersion: "https://doi.org/10.5281/zenodo.19356074",
  source: "https://github.com/tomarp/neurosync-platform",
  project: "https://github.com/tomarp/neurosync-project",
  music: "https://cordis.europa.eu/project/id/101073357",
  nextroom: "https://doi.org/10.1016/j.buildenv.2021.108744",
};

export const OUTPUTS = [
  { kind: "Protocol", title: "NEUROSYNC protocol: Multimodal auditory stimulation under chromatic ambient lighting",
    where: "protocols.io", id: "10.17504/protocols.io.rm7vz4e52lx1/v1", href: LINKS.protocol,
    note: "The procedure as conducted, with equipment and lighting measurements." },
  { kind: "Dataset", title: "NEUROSYNC Multimodal Study Dataset (Non-Video Cohort)",
    where: "Zenodo · restricted access", id: "10.5281/zenodo.20733804", href: LINKS.dataset,
    note: "EEG, wrist physiology, questionnaires and timing for all 40 sessions; access on request." },
  { kind: "Software", title: "NEUROSYNC experiment platform",
    where: "Zenodo · GitHub · MIT", id: "10.5281/zenodo.19356073", href: LINKS.software,
    note: "This website's platform. Version 1.0.0 archives the version used for data collection." },
  { kind: "Code and results", title: "NEUROSYNC project repository",
    where: "GitHub · MIT / CC BY 4.0", id: "github.com/tomarp/neurosync-project", href: LINKS.project,
    note: "Processing and analysis code, aggregate results and figures of every study." },
];

export const STUDIES = [
  { title: "Residualized physiology–behavior convergence for interpreting multimodal occupant-response inference in controlled indoor experiments",
    venue: "Building and Environment", status: "Under review" },
  { title: "NEUROSYNC: An auditable protocol-to-data architecture for multimodal occupant-response experiments under chromatic ambient lighting and auditory stimulation",
    venue: "Journal of Building Engineering", status: "Submitted" },
  { title: "NEUROSYNC: Subjective task experience and acoustic appraisal during auditory stimulation under chromatic ambient lighting",
    venue: "Open Research Europe (Brief Report)", status: "In preparation" },
  { title: "NEUROSYNC: Multimodal auditory stimulation under chromatic ambient lighting: Experiment design and preliminary findings",
    venue: "52nd National Conference of the Italian Acoustical Association (AIA), Perugia, June 2026", status: "Presented" },
];

export const PARTNERS = [
  { src: "visuals/logo/partners/unipg_dark.png", alt: "University of Perugia", href: "https://www.unipg.it", h: 58 },
  { src: "visuals/logo/partners/music_dark.png", alt: "MuSIC doctoral network", href: LINKS.music, h: 44 },
  { src: "visuals/logo/partners/eu_msca_dark.png", alt: "Marie Skłodowska-Curie Actions", href: "https://marie-sklodowska-curie-actions.ec.europa.eu", h: 56 },
  { src: "visuals/logo/partners/eu_funded_dark.png", alt: "Funded by the European Union", href: "https://commission.europa.eu", h: 46 },
];

export const FUNDING = "This project has received funding from the European Union's Horizon Europe research and innovation programme "
  + "under the Marie Skłodowska-Curie grant agreement No 101073357 (MuSIC).";

export const CITATIONS = [
  { label: "Dataset", text: "Tomar, P., & Pisello, A. L. (2026). NEUROSYNC Multimodal Study Dataset: Controlled Human-Building Interaction under Chromatic Lighting (Non-Video Cohort) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.20733804" },
  { label: "Protocol", text: "Tomar, P., & Pisello, A. L. (2026). NEUROSYNC protocol: Multimodal auditory stimulation under chromatic ambient lighting. protocols.io. https://doi.org/10.17504/protocols.io.rm7vz4e52lx1/v1" },
  { label: "Platform", text: "Tomar, P. (2026). NEUROSYNC experiment platform: multisensory experiments in the browser [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.19356073" },
];

export const STATS = [
  { value: "40", label: "participants, one session each" },
  { value: "2", label: "ambient lighting conditions" },
  { value: "10 · 40 Hz", label: "binaural-beat background audio" },
  { value: "4", label: "data streams per session" },
  { value: "~34 min", label: "median session, first to last survey" },
];

// The NEUROSYNC session. Seconds are programmed durations; surveys are self-paced (`seconds: null`, `width` for display).
export const PHASES = [
  { id: "entry", name: "Entry survey", short: "Entry", seconds: null, width: 180, kind: "survey",
    what: "Age group, gender, four health-screening questions, fatigue, mood, energy and thermal sensation.",
    records: ["Questionnaire"] },
  { id: "acclimation", name: "Acclimation", short: "Acclim.", seconds: 150, kind: "rest",
    what: "Seated rest under the assigned lighting while the participant settles into the room.",
    records: ["EEG", "Wrist physiology", "Video"] },
  { id: "baseline", name: "Eyes-open resting baseline", short: "Baseline", seconds: 300, kind: "rest",
    what: "Eyes open, minimal movement: the resting reference for EEG and physiology.",
    records: ["EEG", "Wrist physiology", "Video"] },
  { id: "task1", name: "Block 1 · verbal-semantic task", short: "Block 1", seconds: 600, kind: "task1",
    what: "Ten spoken statements, 60 s each. For each, the participant judges whether the sentence contained an inconsistency.",
    stimulus: "10 Hz binaural-beat background audio over headphones",
    records: ["EEG", "Wrist physiology", "Video"] },
  { id: "survey1", name: "Post-task survey 1", short: "Survey", seconds: null, width: 140, kind: "survey",
    what: "21 items: engagement, focus, difficulty and alertness for the task just completed, cognitive load, emotional state, and the thermal, air, lighting and acoustic environment.",
    records: ["Questionnaire"] },
  { id: "task2", name: "Block 2 · visuospatial task", short: "Block 2", seconds: 600, kind: "task2",
    what: "Ten visual illusions, 60 s each. The participant searches for a hidden target and reports whether it was found.",
    stimulus: "40 Hz binaural-beat background audio over headphones",
    records: ["EEG", "Wrist physiology", "Video"] },
  { id: "survey2", name: "Post-task survey 2", short: "Survey", seconds: null, width: 140, kind: "survey",
    what: "The same 21 items, now about the visuospatial block.",
    records: ["Questionnaire"] },
];

export const LIGHTING = {
  red: { name: "Red ambient lighting", spec: "White + Red · 221.3 lx · 3750 K", n: 20 },
  blue: { name: "Blue ambient lighting", spec: "White + Blue · 216.8 lx · 4359 K", n: 20 },
};

export const STREAMS = [
  { id: "eeg", name: "EEG", device: "Muse S headband", detail: "4 channels (TP9, AF7, AF8, TP10) at 256 Hz; spectral band power per protocol phase." },
  { id: "eda", name: "Electrodermal activity", device: "Empatica EmbracePlus", detail: "4 Hz skin conductance, with blood volume pulse and acceleration at 64 Hz and skin temperature at 1 Hz." },
  { id: "video", name: "Video", device: "Room camera", detail: "Face, gesture and posture features per phase. Raw video is not shared, to protect privacy." },
  { id: "survey", name: "Questionnaires", device: "Experiment platform", detail: "Entry survey and a 21-item post-task survey after each block, on the same timeline." },
];

export const PRINCIPLES = [
  { title: "A fixed, published protocol", text: "Every session followed the same sequence, documented on protocols.io and run by the experiment platform." },
  { title: "Balanced scheduling", text: "Twenty red and twenty blue sessions, spread over four time-of-day strata of ten sessions each." },
  { title: "One timeline per session", text: "Survey submission times anchor the protocol phases, so every stream is cut into the same eight phases." },
  { title: "Quality control first", text: "Each stream carries coverage and quality flags. Invalid recordings are kept for provenance and excluded from analysis." },
  { title: "Claims the design supports", text: "Task, frequency and order are coupled, so no isolated frequency effect is claimed; phase and condition structure is removed before associations are tested." },
  { title: "An open chain to every number", text: "Processing and analysis code are public, and one command per study reruns its analysis from the dataset to its results." },
];

export const FEATURES = [
  { title: "Protocols as files", text: "Stages, timings, stimuli and surveys live in one JSON file. Change the study without changing code." },
  { title: "Built-in questionnaires", text: "Labelled scales, choices and validation, stored with the session instead of an external form." },
  { title: "Timestamped event log", text: "Every stage, trial, stimulus, response and operator action, with UTC and monotonic time." },
  { title: "Operator controls", text: "Pause, resume, skip, note or abort from a hidden panel; every action is logged." },
  { title: "Private and offline", text: "No server and no tracking. Data stay in the browser until exported; the app works offline after the first visit." },
  { title: "Open and tested", text: "MIT licence, archived on Zenodo, with unit tests and an end-to-end browser test of a full session." },
];

export const STEPS = [
  { title: "Load a protocol", text: "The NEUROSYNC 2025 protocol is built in. Use ?protocol= to load your own file." },
  { title: "Set up the session", text: "Participant ID, condition, automatic time-of-day stratum and a readiness checklist." },
  { title: "Run it", text: "Full screen, with timers, audio and image tasks and surveys. Ctrl+Shift+O opens the operator panel." },
  { title: "Export", text: "session.json plus events, trials and surveys as CSV, ready to align with your other recordings." },
];
