import type { Requirement, SourceRef } from "../types";

/** Curated starter knowledge graph — illustrative, not exhaustive legal advice. */
export const sources: SourceRef[] = [
  {
    id: "src-uk-gdpr",
    title: "UK GDPR",
    jurisdiction: "UK",
    citation: "UK GDPR Arts. 5, 6, 9, 13–14, 30, 35",
    url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/",
    asOf: "2026-03-01",
  },
  {
    id: "src-dpa-2018",
    title: "Data Protection Act 2018",
    jurisdiction: "UK",
    citation: "DPA 2018 Schedules 1 & 2 (special category conditions)",
    url: "https://www.legislation.gov.uk/ukpga/2018/12/contents",
    asOf: "2026-03-01",
  },
  {
    id: "src-mhra-sa",
    title: "MHRA software as a medical device guidance",
    jurisdiction: "UK",
    citation: "MHRA SaMD / medical device software guidance",
    url: "https://www.gov.uk/government/collections/medical-devices-guidance-for-manufacturers",
    asOf: "2025-11-01",
  },
  {
    id: "src-ukca",
    title: "UKCA / UK medical device framework",
    jurisdiction: "UK",
    citation: "UK Medical Devices Regulations pathway (UKCA / transitional)",
    asOf: "2025-11-01",
  },
  {
    id: "src-asa",
    title: "CAP Code / ASA health claims",
    jurisdiction: "UK",
    citation: "CAP Code rules on health & medicinal claims",
    url: "https://www.asa.org.uk/type/non_broadcast/code_section/12.html",
    asOf: "2025-09-01",
  },
  {
    id: "src-ico-ai",
    title: "ICO guidance on AI and data protection",
    jurisdiction: "UK",
    citation: "ICO AI & data protection expectations",
    url: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/artificial-intelligence/",
    asOf: "2025-12-01",
  },
  {
    id: "src-gdpr-eu",
    title: "EU GDPR",
    jurisdiction: "International",
    citation: "Regulation (EU) 2016/679",
    asOf: "2026-03-01",
  },
  {
    id: "src-mdr",
    title: "EU MDR",
    jurisdiction: "International",
    citation: "Regulation (EU) 2017/745 (software qualification & claims)",
    asOf: "2025-10-01",
  },
  {
    id: "src-hipaa",
    title: "HIPAA Privacy & Security Rules",
    jurisdiction: "International",
    citation: "45 CFR Parts 160 & 164 (US health data)",
    asOf: "2025-08-01",
  },
];

export const requirements: Requirement[] = [
  {
    id: "req-lawful-basis",
    title: "Document lawful basis for personal data",
    summary:
      "Identify and record a lawful basis (and special-category condition) for each processing purpose involving health or personal data.",
    jurisdiction: "UK",
    category: "data",
    sourceIds: ["src-uk-gdpr", "src-dpa-2018"],
    evidenceHints: [
      "Privacy notice lawful-basis statements",
      "RoPA / processing inventory",
      "DPIA sections on necessity",
    ],
  },
  {
    id: "req-privacy-notice",
    title: "Transparent privacy notice at intake",
    summary:
      "Provide clear information on purposes, recipients, retention, rights, and international transfers before or at collection.",
    jurisdiction: "Both",
    category: "consent",
    sourceIds: ["src-uk-gdpr", "src-gdpr-eu"],
    evidenceHints: [
      "Current privacy notice",
      "In-app disclosure screenshots",
      "Consent capture UX copy",
    ],
  },
  {
    id: "req-dpia",
    title: "DPIA for high-risk health processing",
    summary:
      "Complete a Data Protection Impact Assessment where processing health data at scale or using novel AI is likely high risk.",
    jurisdiction: "UK",
    category: "data",
    sourceIds: ["src-uk-gdpr", "src-ico-ai"],
    evidenceHints: ["Signed DPIA", "Risk register", "Mitigation plan"],
  },
  {
    id: "req-ropa",
    title: "Records of processing activities",
    summary:
      "Maintain an up-to-date record of processing: categories, purposes, recipients, transfers, and retention.",
    jurisdiction: "Both",
    category: "data",
    sourceIds: ["src-uk-gdpr", "src-gdpr-eu"],
    evidenceHints: ["RoPA spreadsheet", "Data map export"],
  },
  {
    id: "req-device-class",
    title: "Medical device qualification & pathway",
    summary:
      "Determine whether the product is software as a medical device and document the intended UK/EU regulatory pathway.",
    jurisdiction: "Both",
    category: "approvals",
    sourceIds: ["src-mhra-sa", "src-ukca", "src-mdr"],
    evidenceHints: [
      "Intended purpose statement",
      "Qualification memo",
      "Classification rationale",
    ],
  },
  {
    id: "req-claims-substantiation",
    title: "Substantiate public product claims",
    summary:
      "Marketing and onboarding claims about clinical benefit, diagnosis, or treatment must match intended purpose and evidence—and avoid unauthorised medicinal claims.",
    jurisdiction: "UK",
    category: "claims",
    sourceIds: ["src-asa", "src-mhra-sa"],
    evidenceHints: [
      "Claims register",
      "Clinical evidence pack",
      "Website/app copy archive",
    ],
  },
  {
    id: "req-consent-quality",
    title: "Consent is specific, informed, and withdrawable",
    summary:
      "Where consent is relied on, it must be freely given, granular, and as easy to withdraw as to give—especially for health data.",
    jurisdiction: "Both",
    category: "consent",
    sourceIds: ["src-uk-gdpr", "src-gdpr-eu"],
    evidenceHints: [
      "Consent form wording",
      "Withdrawal flow",
      "Audit of consent timestamps",
    ],
  },
  {
    id: "req-processor-terms",
    title: "Processor / supplier contract controls",
    summary:
      "Contracts with processors must include required data-protection clauses: instructions, security, sub-processors, deletion/return, and audit rights.",
    jurisdiction: "Both",
    category: "contracts",
    sourceIds: ["src-uk-gdpr", "src-gdpr-eu"],
    evidenceHints: [
      "Signed DPA / Art. 28 schedule",
      "Sub-processor list",
      "Security addendum",
    ],
  },
  {
    id: "req-security",
    title: "Appropriate security for health data",
    summary:
      "Implement technical and organisational measures proportionate to sensitivity—access control, encryption, logging, and incident response.",
    jurisdiction: "Both",
    category: "security",
    sourceIds: ["src-uk-gdpr", "src-hipaa"],
    evidenceHints: [
      "Security policy",
      "Encryption attestations",
      "Access-control design",
    ],
  },
  {
    id: "req-us-health",
    title: "US health data applicability check",
    summary:
      "If US users or covered entities are in scope, assess HIPAA / state health-privacy applicability and BAA needs.",
    jurisdiction: "International",
    category: "approvals",
    sourceIds: ["src-hipaa"],
    evidenceHints: ["Market scope memo", "BAA template", "Vendor list"],
  },
];

export function getSource(id: string): SourceRef | undefined {
  return sources.find((s) => s.id === id);
}

export function getRequirement(id: string): Requirement | undefined {
  return requirements.find((r) => r.id === id);
}
