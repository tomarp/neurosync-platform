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
