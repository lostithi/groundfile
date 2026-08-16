import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../components/BrandMark";

export function Landing() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="app-shell">
      <header className={`site-nav ${scrolled ? "scrolled" : ""}`}>
        <Link to="/" className="brand">
          <BrandMark />
          Groundfile
        </Link>
        <div className="nav-actions">
          <a className="btn btn-ghost" href="#how">
            How it works
          </a>
          <Link className="btn btn-primary" to="/app">
            Open demo case
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-media" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-brand">Groundfile</p>
          <h1>Turn health-tech documents into a verified compliance case file.</h1>
          <p>
            Not another generic legal chatbot—an evidence-grounded navigator for
            small organisations that need citations, matrices, and human review.
          </p>
          <div className="hero-cta">
            <Link className="btn btn-primary" to="/app">
              Explore the PulseLane demo
            </Link>
            <a className="btn btn-secondary" href="#limits">
              What we refuse to automate
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-inner split">
          <div>
            <h2>Built for workflow, evidence, and auditability</h2>
            <p className="lede">
              Legal AI is advancing quickly for large firms. Groundfile focuses on
              the gap for startups: affordable, explainable compliance navigation
              with jurisdiction and date awareness—and clear escalation to people.
            </p>
            <ul className="feature-list">
              <li>
                <strong>Requirement-to-evidence matrix</strong>
                <span>
                  Map approvals, data duties, claims, and contracts to supporting
                  excerpts—not free-floating answers.
                </span>
              </li>
              <li>
                <strong>Document & clause extraction</strong>
                <span>
                  Pull lawful basis, retention, consent bundling, and processor
                  gaps from the files you already have.
                </span>
              </li>
              <li>
                <strong>UK vs international tagging</strong>
                <span>
                  See which expectations are UK-specific and which travel with EU,
                  US, or cross-border expansion.
                </span>
              </li>
              <li>
                <strong>Human review & audit trail</strong>
                <span>
                  Low-risk drafting and triage stay in-product; legal judgment is
                  escalated with a durable record.
                </span>
              </li>
            </ul>
          </div>
          <aside className="quote-panel">
            <p>
              “Outputs should provide supporting evidence, be meaningful to users,
              and operate within clearly defined limits.”
            </p>
            <span className="muted">
              Principle drawn from explainability research in legal AI—Groundfile
              is designed around that constraint.
            </span>
          </aside>
        </div>
      </section>

      <section className="section" id="limits">
        <div className="section-inner">
          <h2>What not to build—and what we start with</h2>
          <p className="lede">
            The first product is a human-in-the-loop assistant for summarisation,
            intake, chronology, and first drafts—not autonomous legal advice.
          </p>
          <div className="avoid-grid">
            <div>
              <h3>Avoid</h3>
              <p>
                Generic “ask a lawyer” chatbots and definitive advice without
                jurisdiction or date checks.
              </p>
            </div>
            <div>
              <h3>Avoid</h3>
              <p>
                Autonomous court filing, win-prediction engines, or uploading
                confidential files to uncontrolled public models.
              </p>
            </div>
            <div>
              <h3>Start here</h3>
              <p>
                Case intake, data maps, claim registers, risk flags on
                consent/privacy/contracts, and evidence matrices.
              </p>
            </div>
            <div>
              <h3>Always escalate</h3>
              <p>
                Device classification, clinical claims, and high-severity contract
                gaps go to a qualified professional.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>© {new Date().getFullYear()} Groundfile</span>
        <span>
          Demo only — not legal advice. Knowledge snapshot shown with as-of dates.
        </span>
      </footer>
    </div>
  );
}
