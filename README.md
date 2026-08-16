# Groundfile

Evidence-grounded compliance navigator for small health-tech companies.

Groundfile turns intake documents and timelines into an explainable **case file**—with clause extraction, a requirement-to-evidence matrix, claim checks, jurisdiction tags (UK vs international), human review actions, and an audit trail.

This is intentionally **not** a generic “ask a lawyer” chatbot.

## Demo

```bash
npm install
npm run dev
```

Open the app, then **Explore the PulseLane demo** to walk a fictional UK wellness startup through:

- Document & clause extraction (local heuristics)
- Data processing map
- Requirement → evidence matrix with source citations and as-of dates
- Claims substantiation flags
- Consent / privacy / contract risk review
- Audit trail for approve / escalate actions

## Design constraints

- Human-in-the-loop for legal judgment
- Outputs cite sources and case excerpts
- Knowledge entries carry jurisdiction + as-of dates
- Demo analysis runs locally—no confidential upload to a public model
- Clear “not legal advice” framing

## Stack

Vite · React · TypeScript · React Router
