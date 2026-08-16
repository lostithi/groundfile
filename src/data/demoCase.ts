import type { CaseFile } from "../types";

const privacyNotice = `PRIVACY NOTICE — PulseLane Wellness (UK)
Last updated: 12 January 2026

Who we are
PulseLane Ltd ("we") provides a mobile wellness coaching app that helps users track sleep, mood, and heart-rate variability from wearable devices.

What we collect
• Account data: name, email, date of birth
• Health-related data: sleep scores, HRV, self-reported mood, optional medication reminders
• Device identifiers and usage analytics

Purposes
We use this information to personalise coaching tips, improve our models, and send product updates.

Lawful bases
We rely on consent for health data and legitimate interests for analytics.

Retention
We keep account data for as long as your account is active. Health metrics may be retained for research.

Sharing
We share data with AWS (hosting), Mixpanel (analytics), and CoachAPI Ltd (coaching content API). International transfers may occur to the United States.

Your rights
You may request access or deletion by emailing privacy@pulselane.example.`;

const consentForm = `CONSENT TO PROCESSING — PulseLane
By creating an account I agree that PulseLane may process my health and wellness data to provide personalised coaching and to improve the service, including training machine learning models on my data.

I understand I can contact support to change preferences.
[ ] I agree to marketing emails
[x] I agree to all data uses above`;

const supplierContract = `DATA PROCESSING ADDENDUM — CoachAPI Ltd
1. Processor shall process personal data only to provide the coaching content API.
2. Security: Processor will use industry-standard measures.
3. Sub-processors may be engaged with notice where practicable.
4. On termination, Processor will delete or return data within a commercially reasonable period.
5. Audit rights are limited to annual questionnaire responses.`;

const claimsCopy = `Website homepage (archived 1 Feb 2026)
"PulseLane diagnoses early signs of burnout and clinically reduces anxiety in 2 weeks."
"Our MHRA-approved AI doctor is trusted by the NHS."
"Track HRV like a cardiologist in your pocket."`;

const dpiaExcerpt = `DPIA DRAFT v0.3 — PulseLane ML personalisation
Risks identified: special-category data at scale; model drift; unclear secondary use for training.
Mitigations proposed: purpose limitation review; human oversight of coaching tips; encryption at rest.
Status: draft — not yet signed by DPO.`;

const timeline = `COMPLIANCE TIMELINE
2025-09-01 Incorporates PulseLane Ltd (England & Wales)
2025-10-12 Soft launch UK beta (200 users)
2025-11-03 Engages CoachAPI Ltd
2025-12-18 Draft DPIA started
2026-01-12 Privacy notice published
2026-02-01 Marketing site claims updated
2026-02-20 Considering EU expansion and US pilot`;

export const demoCase: CaseFile = {
  id: "case-pulselane",
  organisation: "PulseLane Ltd",
  productName: "PulseLane Wellness",
  productSummary:
    "Consumer wellness coaching app combining wearable HRV/sleep data with AI-generated tips. UK beta live; EU/US expansion under consideration.",
  markets: ["United Kingdom", "EU (planned)", "United States (pilot interest)"],
  createdAt: "2026-02-21T09:00:00Z",
  asOf: "2026-03-01",
  documents: [
    {
      id: "doc-privacy",
      name: "Privacy Notice v1.2.pdf",
      kind: "privacy_notice",
      uploadedAt: "2026-02-21T09:05:00Z",
      text: privacyNotice,
      extractedClauses: [],
    },
    {
      id: "doc-consent",
      name: "In-app consent copy.docx",
      kind: "consent_form",
      uploadedAt: "2026-02-21T09:06:00Z",
      text: consentForm,
      extractedClauses: [],
    },
    {
      id: "doc-dpa",
      name: "CoachAPI DPA.pdf",
      kind: "supplier_contract",
      uploadedAt: "2026-02-21T09:07:00Z",
      text: supplierContract,
      extractedClauses: [],
    },
    {
      id: "doc-claims",
      name: "Homepage claims archive.txt",
      kind: "claims_copy",
      uploadedAt: "2026-02-21T09:08:00Z",
      text: claimsCopy,
      extractedClauses: [],
    },
    {
      id: "doc-dpia",
      name: "DPIA draft v0.3.docx",
      kind: "dpia",
      uploadedAt: "2026-02-21T09:09:00Z",
      text: dpiaExcerpt,
      extractedClauses: [],
    },
    {
      id: "doc-timeline",
      name: "Compliance timeline.md",
      kind: "timeline",
      uploadedAt: "2026-02-21T09:10:00Z",
      text: timeline,
      extractedClauses: [],
    },
  ],
  dataMap: [],
  claims: [],
  evidence: [],
  matrix: [],
  risks: [],
  auditTrail: [
    {
      id: "aud-1",
      at: "2026-02-21T09:10:00Z",
      actor: "system",
      action: "case_created",
      detail: "Case file opened for PulseLane Wellness demo workspace.",
    },
  ],
};
