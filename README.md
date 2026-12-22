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

---

## Step-by-Step: How to Run & Use It for Yourself

### Step 1: Clone & Install Dependencies

```bash
git clone https://github.com/naven-charan/nexusops-ai.git
cd nexusops-ai
npm install
```

### Step 2: Configure Environment (Optional for Live Gemini AI)

```bash
cp .env.example .env.local
```

- Open `.env.local` and set `GEMINI_API_KEY=your_api_key_here` if you want live `gemini-4-hydrogen` reasoning for Natural-Language Analytics, Executive Briefings, and Scenario Simulations.
- If you leave `GEMINI_API_KEY` blank, NexusOps AI automatically uses its built-in deterministic telemetry engine so every feature still works offline.

### Step 3: Start the Platform

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On the first request, the local SQLite database (`data/aegisops.db`) is created and seeded automatically.

### Step 4: Explore the Workflows

1. **Switch RBAC Roles** (top-right dropdown): Test how `CEO`, `CFO`, `VP_SUPPORT`, `VP_SALES`, `CISO`, and `OPS_LEAD` see different departments, masked/unmasked financial & compliance data, and approval permissions.
2. **Inspect Root Causes**: In **Command Center**, click **Inspect Causal Chain & Evidence** on any incident to trace the cross-system timeline and source tickets/commits.
3. **Ask the Copilot & Generate Briefings**: Use the **Natural-Language Analytics Copilot** or click **Generate** on **Executive Briefing** — every action is recorded in the immutable audit log.
4. **Approve or Block Actions**: Use **Procurement & Spend** to Hold/Block flagged invoices, or **Approvals & Simulator** to approve/reject AI-drafted playbooks and stress-test churn/supply-chain scenarios.
5. **Export Board Reports**: Click **Export Board Report** in the header to download a Markdown or JSON executive summary.

---

## Step-by-Step: Adapting It for Your Own Company Data

To replace the built-in demo dataset with your organization's live systems:

1. **Replace the Seed Data (`src/db/seed.ts`)**:
   - Update or clear `src/db/seed.ts` and point your own ingestion scripts/webhooks at the tables defined in `src/db/schema.ts` (`accounts`, `signals`, `incidents`, `vendor_invoices`, `compliance_controls`, `approvals`, `department_health`).
2. **Connect Live Tool Webhooks**:
   - Add Next.js API routes under `src/app/api/ingest/` to receive webhooks or scheduled syncs from your CRM (Salesforce/HubSpot), Support (Zendesk/Intercom), Engineering (Jira/GitHub), Finance (NetSuite/Stripe), and Identity (Okta).
3. **Wire Real Action Execution**:
   - In `src/app/api/approvals/[id]/route.ts`, trigger outbound API calls (e.g., create a Jira ticket, post a Slack alert, or hold a NetSuite invoice) right after an authorized user approves an action.
4. **Enable Production Auth & Database**:
   - Replace the demo role selector in `src/components/OpsPlatform.tsx` with your SSO provider (Okta, Azure AD, Clerk, or NextAuth) and derive the user's `RoleId` from their authenticated session.
   - For multi-instance cloud hosting, swap the SQLite driver in `src/db/index.ts` and `drizzle.config.ts` for PostgreSQL (e.g., Neon, Supabase, or RDS).
5. **Build & Deploy**:
   ```bash
   npm run build
   npm start
   ```
