# NexusOps AI — Enterprise Operations Intelligence Platform

An enterprise operations control center that connects cross-system telemetry (CRM, support, engineering, finance, compliance, and supply chain) to detect business problems early, trace root causes with supporting evidence, forecast revenue and operational risk, and govern human-approved execution.

## Key Capabilities

- **Live Operations Map**: Real-time department health scores, KPIs, and alert trends across Revenue, Support, Engineering, Supply Chain, Finance, and Risk.
- **Early-Warning & Root-Cause Engine**: Correlates cross-system signals into causal chains with an interactive Evidence Panel linking directly to source records.
- **Customer Escalation & Revenue-Risk Radar**: Tracks enterprise accounts by churn risk, ARR exposure, sentiment, and renewal timeline.
- **Procurement & Spend Optimizer**: Flags duplicate invoices, overpriced renewals, and maverick spend against contract benchmarks with Hold/Block and Approve controls.
- **Compliance & Audit Evidence Manager**: Tracks SOC 2, ISO 27001, GDPR, and HIPAA control readiness alongside an immutable governance audit log.
- **Human-in-the-Loop Approvals & Scenario Simulator**: Role-based approval queue (`CEO`, `CFO`, `VP_SUPPORT`, `VP_SALES`, `CISO`, `OPS_LEAD`) and interactive stress-testing for churn, supplier outages, and hotfix turnaround.
- **Natural-Language Analytics & Executive Briefings**: Query operational telemetry in plain English and export board-ready Markdown/JSON reports.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite (`better-sqlite3`) + Drizzle ORM
- **AI Engine**: `@google/genai` (with deterministic telemetry fallback when `GEMINI_API_KEY` is unset)

## Getting Started

```bash
npm install
cp .env.example .env.local   # Optional: set GEMINI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The SQLite database (`data/aegisops.db`) initializes and seeds automatically on first request.
