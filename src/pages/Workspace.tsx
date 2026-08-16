import { useMemo, useState, useSyncExternalStore } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { BrandMark } from "../components/BrandMark";
import { JurisdictionChip } from "../components/JurisdictionChip";
import { StatusChip } from "../components/StatusChip";
import { getRequirement, getSource, requirements } from "../data/knowledge";
import {
  getCaseFile,
  reanalyzeCase,
  reviewCaseItem,
  subscribeCaseFile,
} from "../lib/caseStore";
import type { CaseFile, ReviewState } from "../types";

function useCaseFile() {
  const caseFile = useSyncExternalStore(subscribeCaseFile, getCaseFile, getCaseFile);
  const [notice, setNotice] = useState<string | null>(null);

  const review = (kind: "risk" | "matrix", id: string, state: ReviewState) => {
    reviewCaseItem(kind, id, state);
    setNotice(
      state === "escalated"
        ? "Marked for professional escalation and logged in the audit trail."
        : "Review decision recorded in the audit trail.",
    );
    window.setTimeout(() => setNotice(null), 3200);
  };

  const reanalyze = () => {
    reanalyzeCase();
    setNotice("Local analysis re-run. Prior review decisions were reset.");
    window.setTimeout(() => setNotice(null), 3200);
  };

  return { caseFile, review, reanalyze, notice };
}

function Overview({ caseFile }: { caseFile: CaseFile }) {
  const counts = useMemo(() => {
    const matrix = caseFile.matrix;
    return {
      docs: caseFile.documents.length,
      risks: caseFile.risks.filter((r) => r.severity === "high").length,
      missing: matrix.filter((m) => m.status === "missing").length,
      pending: caseFile.risks.filter((r) => r.reviewState === "pending").length,
    };
  }, [caseFile]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{caseFile.productName}</h1>
          <p>{caseFile.productSummary}</p>
          <div className="meta-row">
            <span className="chip">{caseFile.organisation}</span>
            <span className="chip signal">Knowledge as-of {caseFile.asOf}</span>
            {caseFile.markets.map((m) => (
              <span className="chip" key={m}>
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="banner warn">
        Groundfile prepares an explainable case file for human review. It does not
        provide definitive legal advice. High-severity items should be escalated
        to a qualified professional.
      </div>

      <div className="grid-stats">
        <div className="stat">
          <div className="label">Documents in file</div>
          <div className="value">{counts.docs}</div>
        </div>
        <div className="stat">
          <div className="label">High-severity risks</div>
          <div className="value">{counts.risks}</div>
        </div>
        <div className="stat">
          <div className="label">Missing requirements</div>
          <div className="value">{counts.missing}</div>
        </div>
        <div className="stat">
          <div className="label">Awaiting review</div>
          <div className="value">{counts.pending}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Startup questions this case file answers</h2>
        </div>
        <div className="panel-body">
          {[
            "What approvals or documentation do we need?",
            "What personal or health data are we processing?",
            "Which claims can we make—and what evidence supports each?",
            "What risks sit in consent forms, privacy notices, or supplier contracts?",
            "Which requirements are UK-specific vs international?",
          ].map((q) => (
            <div
              className="row compact"
              key={q}
              style={{ gridTemplateColumns: "1fr" }}
            >
              <div>{q}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Documents({ caseFile }: { caseFile: CaseFile }) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Documents & clauses</h1>
          <p>
            Intake extracts labelled clauses with source excerpts. Nothing is sent
            to an uncontrolled public model in this demo—analysis runs locally.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Case documents</h2>
          <span className="muted">{caseFile.documents.length} files</span>
        </div>
        <div className="panel-body">
          {caseFile.documents.map((doc) => (
            <div className="row docs" key={doc.id}>
              <div>
                <strong>{doc.name}</strong>
                <div className="muted">{doc.kind.replaceAll("_", " ")}</div>
              </div>
              <div>
                <span className="chip">{doc.extractedClauses.length} clauses</span>
              </div>
              <div>
                {doc.extractedClauses.slice(0, 3).map((c) => (
                  <div key={c.id} style={{ marginBottom: "0.65rem" }}>
                    <strong>{c.label}</strong>
                    <div className="excerpt">{c.excerpt}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function DataMap({ caseFile }: { caseFile: CaseFile }) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Data processing map</h1>
          <p>
            Personal and health data categories inferred from privacy, consent, and
            DPIA materials—ready to feed a formal RoPA.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Processing activities</h2>
        </div>
        <div className="panel-body">
          {caseFile.dataMap.map((item) => (
            <div className="row" key={item.id}>
              <div>
                <strong>{item.dataCategory}</strong>
                {item.isSpecialCategory && (
                  <div className="meta-row">
                    <span className="chip signal">Special category / health-related</span>
                  </div>
                )}
              </div>
              <div className="muted">{item.purpose}</div>
              <div className="muted">
                <div>{item.legalBasisHint}</div>
                <div style={{ marginTop: "0.35rem" }}>
                  Retention: {item.retentionHint}
                </div>
              </div>
              <div className="muted">
                Sources:{" "}
                {item.sourceDocumentIds
                  .map((id) => caseFile.documents.find((d) => d.id === id)?.name)
                  .filter(Boolean)
                  .join(", ") || "—"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Matrix({
  caseFile,
  review,
}: {
  caseFile: CaseFile;
  review: (kind: "risk" | "matrix", id: string, state: ReviewState) => void;
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Requirement → evidence matrix</h1>
          <p>
            Each duty links to citations and case evidence. Gaps stay visible until
            a reviewer approves or escalates.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Matrix</h2>
          <span className="muted">{requirements.length} requirements tracked</span>
        </div>
        <div className="panel-body">
          {caseFile.matrix.map((row) => {
            const req = getRequirement(row.requirementId);
            if (!req) return null;
            const evidence = caseFile.evidence.filter(
              (e) =>
                row.evidenceIds.includes(e.id) ||
                e.requirementIds.includes(req.id),
            );
            return (
              <div className="row" key={row.requirementId}>
                <div>
                  <strong>{req.title}</strong>
                  <div className="muted">{req.summary}</div>
                  <div className="meta-row">
                    <JurisdictionChip value={req.jurisdiction} />
                    <span className="chip">{req.category}</span>
                  </div>
                  <div className="source-list">
                    {req.sourceIds.map((sid) => {
                      const src = getSource(sid);
                      if (!src) return null;
                      return (
                        <span className="chip" key={sid} title={src.citation}>
                          {src.title} · {src.asOf}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <StatusChip value={row.status} />
                  <div style={{ marginTop: "0.5rem" }}>
                    <StatusChip value={row.reviewState} />
                  </div>
                </div>
                <div>
                  {evidence.length === 0 && (
                    <div className="muted">No linked evidence yet.</div>
                  )}
                  {evidence.slice(0, 3).map((ev) => (
                    <div key={ev.id} style={{ marginBottom: "0.5rem" }}>
                      <strong>{ev.title}</strong>
                      {ev.excerpt && <div className="excerpt">{ev.excerpt}</div>}
                    </div>
                  ))}
                  {row.gaps.length > 0 && (
                    <ul className="gap-list">
                      {row.gaps.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => review("matrix", row.requirementId, "approved")}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => review("matrix", row.requirementId, "escalated")}
                  >
                    Escalate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function Claims({ caseFile }: { caseFile: CaseFile }) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Claims & substantiation</h1>
          <p>
            Public statements are scored against evidence present in the case file.
            Unsupported clinical or authority claims are flagged for counsel.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Claims register</h2>
        </div>
        <div className="panel-body">
          {caseFile.claims.map((claim) => (
            <div className="row claims" key={claim.id}>
              <div>
                <strong>“{claim.claim}”</strong>
              </div>
              <div>
                <StatusChip value={claim.allowedStatus} />
              </div>
              <div className="muted">{claim.notes}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Risks({
  caseFile,
  review,
}: {
  caseFile: CaseFile;
  review: (kind: "risk" | "matrix", id: string, state: ReviewState) => void;
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Risk flags</h1>
          <p>
            Consent forms, privacy notices, and supplier contracts are scanned for
            common failure modes—then queued for human decision.
          </p>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Open risks</h2>
        </div>
        <div className="panel-body">
          {caseFile.risks.map((risk) => (
            <div className="row risks" key={risk.id}>
              <div>
                <strong>{risk.title}</strong>
                <div className="meta-row">
                  <span className="chip">{risk.area}</span>
                  <StatusChip value={risk.severity} />
                  <StatusChip value={risk.reviewState} />
                </div>
                <div className="muted" style={{ marginTop: "0.45rem" }}>
                  {risk.detail}
                </div>
                {risk.excerpt && <div className="excerpt">{risk.excerpt}</div>}
              </div>
              <div className="muted">
                {caseFile.documents.find((d) => d.id === risk.documentId)?.name ??
                  "—"}
              </div>
              <div className="muted">{risk.recommendation}</div>
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => review("risk", risk.id, "approved")}
                >
                  Accept mitigation
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-small"
                  onClick={() => review("risk", risk.id, "escalated")}
                >
                  Escalate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Audit({
  caseFile,
  reanalyze,
}: {
  caseFile: CaseFile;
  reanalyze: () => void;
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Review & audit trail</h1>
          <p>
            Every analysis run and reviewer action is recorded. Regulation version
            tracking is represented via source as-of dates in the knowledge graph.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={reanalyze}>
          Re-run local analysis
        </button>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>Audit log</h2>
        </div>
        <div className="panel-body">
          {caseFile.auditTrail.map((event) => (
            <div className="row audit" key={event.id}>
              <div className="muted">{new Date(event.at).toLocaleString()}</div>
              <div>
                <strong>{event.actor}</strong>
                <div className="muted">{event.action}</div>
              </div>
              <div className="muted">{event.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function Workspace() {
  const { caseFile, review, reanalyze, notice } = useCaseFile();

  return (
    <div className="workspace">
      <aside className="side">
        <Link to="/" className="brand">
          <BrandMark />
          Groundfile
        </Link>
        <nav>
          <NavLink to="/app" end>
            Overview
          </NavLink>
          <NavLink to="/app/documents">Documents</NavLink>
          <NavLink to="/app/data">Data map</NavLink>
          <NavLink to="/app/matrix">Evidence matrix</NavLink>
          <NavLink to="/app/claims">Claims</NavLink>
          <NavLink to="/app/risks">Risk flags</NavLink>
          <NavLink to="/app/audit">Review & audit</NavLink>
        </nav>
        <div className="disclaimer">
          Human-in-the-loop demo. Local analysis only. Not a substitute for legal
          advice. Escalate judgment calls.
        </div>
      </aside>
      <main className="main">
        {notice && <div className="banner">{notice}</div>}
        <Routes>
          <Route index element={<Overview caseFile={caseFile} />} />
          <Route path="documents" element={<Documents caseFile={caseFile} />} />
          <Route path="data" element={<DataMap caseFile={caseFile} />} />
          <Route
            path="matrix"
            element={<Matrix caseFile={caseFile} review={review} />}
          />
          <Route path="claims" element={<Claims caseFile={caseFile} />} />
          <Route
            path="risks"
            element={<Risks caseFile={caseFile} review={review} />}
          />
          <Route
            path="audit"
            element={<Audit caseFile={caseFile} reanalyze={reanalyze} />}
          />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </main>
    </div>
  );
}
