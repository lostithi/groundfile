import { requirements } from "../data/knowledge";
import type {
  AuditEvent,
  CaseFile,
  DataProcessingItem,
  DocumentAsset,
  EvidenceItem,
  ExtractedClause,
  MatrixRow,
  ProductClaim,
  RequirementStatus,
  RiskFlag,
  ReviewState,
} from "../types";

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function findExcerpt(text: string, needle: RegExp): string | undefined {
  const match = text.match(needle);
  if (!match || match.index === undefined) return undefined;
  const start = Math.max(0, match.index - 40);
  const end = Math.min(text.length, match.index + match[0].length + 80);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

function extractClauses(doc: DocumentAsset): ExtractedClause[] {
  const patterns: { label: string; re: RegExp; tags: string[] }[] = [
    {
      label: "Lawful basis",
      re: /lawful bas[ie]s?[^\n.]{0,160}/i,
      tags: ["lawful_basis", "data"],
    },
    {
      label: "Health / special category data",
      re: /health[^\n.]{0,140}|special[- ]category|medication|HRV|sleep/i,
      tags: ["special_category", "data"],
    },
    {
      label: "Retention",
      re: /retain(?:ed|s)?[^\n.]{0,140}|retention[^\n.]{0,140}/i,
      tags: ["retention"],
    },
    {
      label: "International transfer",
      re: /international transfer[^\n.]{0,140}|United States[^\n.]{0,80}/i,
      tags: ["transfers"],
    },
    {
      label: "Consent bundling",
      re: /agree to all|including training|improve the service/i,
      tags: ["consent", "risk"],
    },
    {
      label: "Processor security",
      re: /industry-standard|security|encrypt/i,
      tags: ["contracts", "security"],
    },
    {
      label: "Audit / deletion rights",
      re: /audit|delete or return|commercially reasonable/i,
      tags: ["contracts"],
    },
    {
      label: "Clinical / diagnostic claim",
      re: /diagnos(?:es|e|is)|clinically|MHRA-approved|NHS|anxiety|cardiologist/i,
      tags: ["claims", "risk"],
    },
    {
      label: "DPIA status",
      re: /DPIA|not yet signed|model drift|secondary use/i,
      tags: ["dpia"],
    },
  ];

  const clauses: ExtractedClause[] = [];
  for (const p of patterns) {
    const match = doc.text.match(p.re);
    if (!match || match.index === undefined) continue;
    clauses.push({
      id: uid("clause"),
      label: p.label,
      excerpt: match[0].trim(),
      start: match.index,
      end: match.index + match[0].length,
      tags: p.tags,
    });
  }
  return clauses;
}

function buildDataMap(docs: DocumentAsset[]): DataProcessingItem[] {
  const privacy = docs.find((d) => d.kind === "privacy_notice");
  return [
    {
      id: "data-account",
      dataCategory: "Account identifiers (name, email, date of birth)",
      isSpecialCategory: false,
      purpose: "Account administration and communications",
      legalBasisHint: "Contract / legitimate interests (check notice)",
      retentionHint: "While account active (stated)",
      sourceDocumentIds: privacy ? [privacy.id] : [],
    },
    {
      id: "data-health",
      dataCategory: "Health-related wellness metrics (sleep, HRV, mood, meds)",
      isSpecialCategory: true,
      purpose: "Personalised coaching tips",
      legalBasisHint: "Consent asserted — verify granularity & withdrawal",
      retentionHint: "May be retained for research (vague)",
      sourceDocumentIds: privacy ? [privacy.id] : [],
    },
    {
      id: "data-analytics",
      dataCategory: "Device identifiers & usage analytics",
      isSpecialCategory: false,
      purpose: "Product analytics (Mixpanel)",
      legalBasisHint: "Legitimate interests claimed in notice",
      retentionHint: "Not specified",
      sourceDocumentIds: privacy ? [privacy.id] : [],
    },
    {
      id: "data-training",
      dataCategory: "User health data for ML model training",
      isSpecialCategory: true,
      purpose: "Improve models / secondary use",
      legalBasisHint: "Bundled into consent — high scrutiny",
      retentionHint: "Unclear",
      sourceDocumentIds: docs
        .filter((d) => d.kind === "consent_form" || d.kind === "dpia")
        .map((d) => d.id),
    },
  ];
}

function buildEvidence(
  docs: DocumentAsset[],
  dataMap: DataProcessingItem[],
): EvidenceItem[] {
  const evidence: EvidenceItem[] = [];
  for (const doc of docs) {
    for (const clause of doc.extractedClauses) {
      evidence.push({
        id: uid("ev"),
        title: `${clause.label} — ${doc.name}`,
        summary: clause.excerpt,
        documentId: doc.id,
        excerpt: clause.excerpt,
        requirementIds: [],
        claimIds: [],
      });
    }
  }

  evidence.push({
    id: "ev-datamap",
    title: "Derived data-processing map",
    summary: `${dataMap.length} processing activities extracted from intake documents.`,
    requirementIds: ["req-ropa", "req-lawful-basis"],
    claimIds: [],
  });

  const privacy = docs.find((d) => d.kind === "privacy_notice");
  if (privacy) {
    evidence.push({
      id: "ev-privacy-published",
      title: "Privacy notice published",
      summary:
        "Organisation has a published privacy notice covering collection purposes and sharing.",
      documentId: privacy.id,
      excerpt: findExcerpt(privacy.text, /What we collect[\s\S]{0,120}/i),
      requirementIds: ["req-privacy-notice"],
      claimIds: [],
    });
  }

  const dpia = docs.find((d) => d.kind === "dpia");
  if (dpia) {
    evidence.push({
      id: "ev-dpia-draft",
      title: "DPIA draft exists",
      summary:
        "A DPIA draft identifies high-risk ML personalisation but is unsigned.",
      documentId: dpia.id,
      excerpt: findExcerpt(dpia.text, /Status:[^\n]+/i),
      requirementIds: ["req-dpia"],
      claimIds: [],
    });
  }

  return evidence;
}

function buildClaims(docs: DocumentAsset[]): ProductClaim[] {
  const claimsDoc = docs.find((d) => d.kind === "claims_copy");
  if (!claimsDoc) return [];

  const lines = claimsDoc.text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith('"') || l.startsWith("“"));

  return lines.map((line) => {
    const claim = line.replace(/^["“]|["”]$/g, "");
    let allowedStatus: ProductClaim["allowedStatus"] = "needs_review";
    let notes = "Requires human legal/regulatory review before use.";

    if (/diagnos|clinically|anxiety|MHRA-approved|NHS|cardiologist/i.test(claim)) {
      allowedStatus = "unsupported";
      notes =
        "Strong clinical/authority claim. No device approval evidence or clinical study pack linked in this case file.";
    } else if (/track|coach|wellness|sleep/i.test(claim)) {
      allowedStatus = "weak";
      notes =
        "Lifestyle framing may be safer, but still needs substantiation and intended-purpose alignment.";
    }

    return {
      id: uid("claim"),
      claim,
      allowedStatus,
      evidenceIds: [],
      notes,
    };
  });
}

function buildRisks(docs: DocumentAsset[]): RiskFlag[] {
  const risks: RiskFlag[] = [];
  const consent = docs.find((d) => d.kind === "consent_form");
  const privacy = docs.find((d) => d.kind === "privacy_notice");
  const contract = docs.find((d) => d.kind === "supplier_contract");
  const claims = docs.find((d) => d.kind === "claims_copy");

  if (consent && /agree to all|training machine learning/i.test(consent.text)) {
    risks.push({
      id: "risk-bundled-consent",
      title: "Bundled consent for coaching + model training",
      severity: "high",
      area: "consent",
      detail:
        "Consent appears to bundle service delivery with secondary ML training and lacks a clear withdrawal path equal to acceptance.",
      documentId: consent.id,
      excerpt: findExcerpt(consent.text, /agree that PulseLane[\s\S]{0,180}/i),
      recommendation:
        "Split purposes, offer granular opt-in for training, and document an easy withdrawal flow. Escalate to counsel.",
      reviewState: "pending",
    });
  }

  if (privacy && /retained for research/i.test(privacy.text)) {
    risks.push({
      id: "risk-retention",
      title: "Vague research retention for health metrics",
      severity: "medium",
      area: "privacy",
      detail:
        "Retention for 'research' is open-ended and may conflict with purpose limitation and storage limitation principles.",
      documentId: privacy.id,
      excerpt: findExcerpt(privacy.text, /Health metrics[\s\S]{0,100}/i),
      recommendation:
        "Define retention periods, research legal basis, and anonymisation criteria.",
      reviewState: "pending",
    });
  }

  if (privacy && /legitimate interests for analytics/i.test(privacy.text)) {
    risks.push({
      id: "risk-li-health-adjacent",
      title: "Legitimate interests asserted beside health data",
      severity: "medium",
      area: "privacy",
      detail:
        "Notice mixes consent for health data with legitimate interests for analytics without a documented LIA.",
      documentId: privacy.id,
      excerpt: findExcerpt(privacy.text, /Lawful bases[\s\S]{0,120}/i),
      recommendation:
        "Complete a legitimate interests assessment and clarify analytics vs special-category processing.",
      reviewState: "pending",
    });
  }

  if (
    contract &&
    (/commercially reasonable/i.test(contract.text) ||
      /annual questionnaire/i.test(contract.text))
  ) {
    risks.push({
      id: "risk-dpa-weak",
      title: "Processor terms may under-specify Art. 28 controls",
      severity: "high",
      area: "contracts",
      detail:
        "Deletion timing is 'commercially reasonable' and audit rights are questionnaire-only—often insufficient for health data processors.",
      documentId: contract.id,
      excerpt: findExcerpt(contract.text, /On termination[\s\S]{0,160}/i),
      recommendation:
        "Negotiate concrete deletion timelines, sub-processor prior authorisation, and meaningful audit rights.",
      reviewState: "pending",
    });
  }

  if (claims && /MHRA-approved|diagnoses|NHS/i.test(claims.text)) {
    risks.push({
      id: "risk-claims",
      title: "Public claims imply medical device / NHS endorsement",
      severity: "high",
      area: "claims",
      detail:
        "Marketing language references diagnosis, MHRA approval, and NHS trust without supporting approvals in the case file.",
      documentId: claims.id,
      excerpt: findExcerpt(
        claims.text,
        /diagnoses[\s\S]{0,120}|MHRA-approved[\s\S]{0,80}/i,
      ),
      recommendation:
        "Pause claims, map each statement to intended purpose and evidence, and obtain regulatory review before republishing.",
      reviewState: "pending",
    });
  }

  return risks;
}

function statusFor(
  requirementId: string,
  docs: DocumentAsset[],
  risks: RiskFlag[],
  claims: ProductClaim[],
): { status: RequirementStatus; gaps: string[]; evidenceIds: string[] } {
  const has = (kind: DocumentAsset["kind"]) => docs.some((d) => d.kind === kind);

  switch (requirementId) {
    case "req-privacy-notice":
      return has("privacy_notice")
        ? {
            status: risks.some(
              (r) => r.id === "risk-retention" || r.id === "risk-li-health-adjacent",
            )
              ? "partial"
              : "met",
            gaps: risks.filter((r) => r.area === "privacy").map((r) => r.title),
            evidenceIds: ["ev-privacy-published"],
          }
        : {
            status: "missing",
            gaps: ["No privacy notice uploaded"],
            evidenceIds: [],
          };
    case "req-consent-quality":
      return {
        status: risks.some((r) => r.id === "risk-bundled-consent")
          ? "partial"
          : has("consent_form")
            ? "needs_review"
            : "missing",
        gaps: ["Granularity and withdrawal not evidenced"],
        evidenceIds: [],
      };
    case "req-dpia":
      return has("dpia")
        ? {
            status: /not yet signed/i.test(
              docs.find((d) => d.kind === "dpia")?.text ?? "",
            )
              ? "partial"
              : "met",
            gaps: ["DPIA not signed / approved"],
            evidenceIds: ["ev-dpia-draft"],
          }
        : { status: "missing", gaps: ["No DPIA"], evidenceIds: [] };
    case "req-ropa":
      return {
        status: "partial",
        gaps: ["Derived map only — formal RoPA not uploaded"],
        evidenceIds: ["ev-datamap"],
      };
    case "req-lawful-basis":
      return {
        status: "partial",
        gaps: ["Special-category condition not clearly documented"],
        evidenceIds: ["ev-datamap"],
      };
    case "req-processor-terms":
      return has("supplier_contract")
        ? {
            status: "partial",
            gaps: ["DPA clauses appear incomplete for health data"],
            evidenceIds: [],
          }
        : {
            status: "missing",
            gaps: ["No processor contract"],
            evidenceIds: [],
          };
    case "req-claims-substantiation":
      return {
        status: claims.some((c) => c.allowedStatus === "unsupported")
          ? "missing"
          : "needs_review",
        gaps: ["No clinical evidence pack linked"],
        evidenceIds: [],
      };
    case "req-device-class":
      return {
        status: "missing",
        gaps: [
          "No intended-purpose / SaMD qualification memo in case file",
          "Public claims may imply medical purpose",
        ],
        evidenceIds: [],
      };
    case "req-security":
      return {
        status: "needs_review",
        gaps: ["No security policy or encryption attestation uploaded"],
        evidenceIds: [],
      };
    case "req-us-health":
      return {
        status: "needs_review",
        gaps: ["US pilot mentioned — HIPAA applicability not assessed"],
        evidenceIds: [],
      };
    default:
      return { status: "needs_review", gaps: [], evidenceIds: [] };
  }
}

function buildMatrix(
  docs: DocumentAsset[],
  risks: RiskFlag[],
  claims: ProductClaim[],
): MatrixRow[] {
  return requirements.map((req) => {
    const { status, gaps, evidenceIds } = statusFor(req.id, docs, risks, claims);
    return {
      requirementId: req.id,
      status,
      evidenceIds,
      gaps,
      reviewState: "pending" as ReviewState,
    };
  });
}

function linkEvidenceToRequirements(caseFile: CaseFile): void {
  for (const row of caseFile.matrix) {
    for (const evId of row.evidenceIds) {
      const ev = caseFile.evidence.find((e) => e.id === evId);
      if (ev && !ev.requirementIds.includes(row.requirementId)) {
        ev.requirementIds.push(row.requirementId);
      }
    }
  }

  for (const ev of caseFile.evidence) {
    const text = `${ev.title} ${ev.summary}`.toLowerCase();
    const add = (id: string) => {
      if (!ev.requirementIds.includes(id)) ev.requirementIds.push(id);
    };
    if (text.includes("lawful")) add("req-lawful-basis");
    if (text.includes("consent")) add("req-consent-quality");
    if (
      text.includes("processor") ||
      text.includes("audit") ||
      text.includes("delete")
    ) {
      add("req-processor-terms");
    }
    if (
      text.includes("claim") ||
      text.includes("diagnos") ||
      text.includes("mhra")
    ) {
      add("req-claims-substantiation");
    }
    if (text.includes("dpia")) add("req-dpia");
    if (text.includes("privacy")) add("req-privacy-notice");
  }
}

export function analyzeCase(base: CaseFile): CaseFile {
  const documents = base.documents.map((doc) => ({
    ...doc,
    extractedClauses: extractClauses(doc),
  }));

  const dataMap = buildDataMap(documents);
  const evidence = buildEvidence(documents, dataMap);
  const claims = buildClaims(documents);
  const risks = buildRisks(documents);
  const matrix = buildMatrix(documents, risks, claims);

  const analyzed: CaseFile = {
    ...base,
    documents,
    dataMap,
    evidence,
    claims,
    risks,
    matrix,
    auditTrail: [
      ...base.auditTrail,
      {
        id: uid("aud"),
        at: new Date().toISOString(),
        actor: "groundfile-engine",
        action: "analysis_completed",
        detail:
          "Extracted clauses, built data map, requirement-to-evidence matrix, claim review, and risk flags. Outputs require human review.",
      } satisfies AuditEvent,
    ],
  };

  linkEvidenceToRequirements(analyzed);
  return analyzed;
}

export function setReviewState(
  caseFile: CaseFile,
  kind: "risk" | "matrix",
  id: string,
  state: ReviewState,
  actor: string,
): CaseFile {
  return {
    ...caseFile,
    risks: caseFile.risks.map((risk) =>
      kind === "risk" && risk.id === id ? { ...risk, reviewState: state } : risk,
    ),
    matrix: caseFile.matrix.map((row) =>
      kind === "matrix" && row.requirementId === id
        ? { ...row, reviewState: state }
        : row,
    ),
    auditTrail: [
      {
        id: uid("aud"),
        at: new Date().toISOString(),
        actor,
        action: `review_${state}`,
        detail: `${kind === "risk" ? "Risk" : "Requirement"} ${id} marked ${state}.`,
      },
      ...caseFile.auditTrail,
    ],
  };
}
