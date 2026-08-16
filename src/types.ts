export type Jurisdiction = "UK" | "International" | "Both";

export type RequirementStatus =
  | "met"
  | "partial"
  | "missing"
  | "needs_review";

export type RiskSeverity = "low" | "medium" | "high";

export type ReviewState = "pending" | "approved" | "escalated";

export interface SourceRef {
  id: string;
  title: string;
  jurisdiction: Jurisdiction;
  citation: string;
  url?: string;
  asOf: string;
}

export interface Requirement {
  id: string;
  title: string;
  summary: string;
  jurisdiction: Jurisdiction;
  category:
    | "approvals"
    | "data"
    | "claims"
    | "consent"
    | "contracts"
    | "security";
  sourceIds: string[];
  evidenceHints: string[];
}

export interface DocumentAsset {
  id: string;
  name: string;
  kind:
    | "privacy_notice"
    | "consent_form"
    | "supplier_contract"
    | "claims_copy"
    | "dpia"
    | "timeline"
    | "other";
  uploadedAt: string;
  text: string;
  extractedClauses: ExtractedClause[];
}

export interface ExtractedClause {
  id: string;
  label: string;
  excerpt: string;
  start: number;
  end: number;
  tags: string[];
}

export interface DataProcessingItem {
  id: string;
  dataCategory: string;
  isSpecialCategory: boolean;
  purpose: string;
  legalBasisHint: string;
  retentionHint: string;
  sourceDocumentIds: string[];
}

export interface ProductClaim {
  id: string;
  claim: string;
  allowedStatus: "supported" | "weak" | "unsupported" | "needs_review";
  evidenceIds: string[];
  notes: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  summary: string;
  documentId?: string;
  excerpt?: string;
  requirementIds: string[];
  claimIds: string[];
}

export interface RiskFlag {
  id: string;
  title: string;
  severity: RiskSeverity;
  area: "consent" | "privacy" | "contracts" | "claims" | "data";
  detail: string;
  documentId?: string;
  excerpt?: string;
  recommendation: string;
  reviewState: ReviewState;
}

export interface MatrixRow {
  requirementId: string;
  status: RequirementStatus;
  evidenceIds: string[];
  gaps: string[];
  reviewState: ReviewState;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface CaseFile {
  id: string;
  organisation: string;
  productName: string;
  productSummary: string;
  markets: string[];
  createdAt: string;
  asOf: string;
  documents: DocumentAsset[];
  dataMap: DataProcessingItem[];
  claims: ProductClaim[];
  evidence: EvidenceItem[];
  matrix: MatrixRow[];
  risks: RiskFlag[];
  auditTrail: AuditEvent[];
}
