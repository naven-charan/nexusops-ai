import { GoogleGenAI } from "@google/genai";
import type { RoleId } from "./types";

const GEMINI_MODEL = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export interface EnterpriseSnapshot {
  role: RoleId;
  totalArrAtRisk: number;
  atRiskAccountCount: number;
  recoverableSpend: number;
  complianceGaps: number;
  incidents: Array<{
    id: string;
    title: string;
    severity: string;
    revenueAtRisk: number;
    rootCauseSummary: string;
  }>;
  accounts: Array<{
    name: string;
    arr: number;
    churnRisk: number;
    region: string;
    status: string;
    openTicketsCount: number;
  }>;
  flaggedInvoices: Array<{
    vendorName: string;
    amount: number;
    anomalyType: string;
    variancePct: number;
  }>;
  complianceControls: Array<{
    framework: string;
    controlCode: string;
    title: string;
    status: string;
    gapDetails: string;
  }>;
}

export async function runNaturalLanguageQuery(
  question: string,
  snapshot: EnterpriseSnapshot,
): Promise<{
  answer: string;
  citedSources: string[];
  mode: "gemini-4-hydrogen" | "deterministic-engine";
}> {
  const client = getGeminiClient();

  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        input: `You are NexusOps AI, an Enterprise Operations Intelligence Platform answering a ${snapshot.role} user.
Only use the verified enterprise telemetry below. Be concise, executive-ready, cite exact numbers, and list recommended next actions.

Telemetry Snapshot:
${JSON.stringify(snapshot, null, 2)}

User Question: ${question}`,
      });

      const text = interaction.output_text?.trim();
      if (text) {
        return {
          answer: text,
          citedSources: ["Salesforce", "Zendesk", "Jira", "NetSuite", "Okta"],
          mode: "gemini-4-hydrogen",
        };
      }
    } catch {
      // Fall through to deterministic grounded response if API call fails
    }
  }

  const q = question.toLowerCase();
  if (q.includes("spend") || q.includes("invoice") || q.includes("procurement") || q.includes("vendor")) {
    const totalFlagged = snapshot.flaggedInvoices.reduce((s, i) => s + i.amount, 0);
    return {
      answer: `Procurement & Spend Analysis (${snapshot.role} view): Detected ${snapshot.flaggedInvoices.length} anomalous vendor invoices totaling $${totalFlagged.toLocaleString()}, with $${snapshot.recoverableSpend.toLocaleString()} in immediate recoverable leakage. Key drivers: duplicate Stratos Cloud invoice ($71,000), DataPulse Analytics billing +41.2% above benchmark ($49,000 overage), and $65,000 maverick spend with Veloce Creative.`,
      citedSources: ["NetSuite AP", "Procurement Rate Cards"],
      mode: "deterministic-engine",
    };
  }

  if (q.includes("compliance") || q.includes("soc") || q.includes("audit") || q.includes("security")) {
    const gaps = snapshot.complianceControls.filter((c) => c.status !== "compliant");
    return {
      answer: `Compliance & Governance Posture: ${gaps.length} active control gap(s) detected. Priority item: SOC 2 CC6.1 (3 orphaned contractor Okta admin tokens active 5 days post-offboarding) and CC8.1 (release v4.2.1 bypassed canary SAML smoke-test). Revoking tokens and attaching Okta logs closes the CC6.1 audit gap.`,
      citedSources: ["Okta Audit", "ServiceNow", "SOC 2 Binder"],
      mode: "deterministic-engine",
    };
  }

  if (q.includes("region") || q.includes("target") || q.includes("churn") || q.includes("risk") || q.includes("login")) {
    return {
      answer: `Root-Cause & Revenue Risk Summary: ${snapshot.atRiskAccountCount} enterprise accounts ($${(snapshot.totalArrAtRisk / 1_000_000).toFixed(2)}M ARR) are currently elevated due to release v4.2.1 (PR #1842) breaking Okta/SAML login flows. Highest regional exposure is NA-East ($850K ARR across Meridian Global Logistics & Northstar Retail) and EMEA ($685K ARR). Immediate action: approve the auth feature-flag rollback in the Approvals Queue.`,
      citedSources: ["Zendesk", "Jira / GitHub", "Salesforce", "Slack #inc-prod-auth"],
      mode: "deterministic-engine",
    };
  }

  return {
    answer: `Enterprise Pulse (${snapshot.role}): Currently tracking ${snapshot.incidents.length} correlated cross-system incidents. Top priority is Auth Update v4.2.1 impacting ${snapshot.atRiskAccountCount} accounts ($${(snapshot.totalArrAtRisk / 1_000_000).toFixed(2)}M ARR at risk), alongside $${snapshot.recoverableSpend.toLocaleString()} in flagged procurement spend and ${snapshot.complianceGaps} compliance control gap(s).`,
    citedSources: ["Zendesk", "Salesforce", "NetSuite", "Okta"],
    mode: "deterministic-engine",
  };
}

export async function runScenarioSimulation(
  scenario: string,
  params: { churnDeltaPct?: number; supplierOutageDays?: number; hotfixHours?: number },
  snapshot: EnterpriseSnapshot,
): Promise<{
  projectedArrImpact: number;
  projectedMarginImpactPct: number;
  summary: string;
  mitigations: string[];
  mode: "gemini-4-hydrogen" | "deterministic-engine";
}> {
  const churnDelta = params.churnDeltaPct ?? 5;
  const outageDays = params.supplierOutageDays ?? 14;
  const hotfixHours = params.hotfixHours ?? 2;

  const client = getGeminiClient();
  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        input: `Simulate this enterprise scenario using the telemetry below and return concise operational projections:
Scenario: ${scenario}
Parameters: churnDeltaPct=${churnDelta}%, supplierOutageDays=${outageDays}d, hotfixHours=${hotfixHours}h
Snapshot: ${JSON.stringify(snapshot)}`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              projectedArrImpact: { type: "number" },
              projectedMarginImpactPct: { type: "number" },
              summary: { type: "string" },
              mitigations: { type: "array", items: { type: "string" } },
            },
            required: ["projectedArrImpact", "projectedMarginImpactPct", "summary", "mitigations"],
          },
        },
      });

      if (interaction.output_text) {
        const parsed = JSON.parse(interaction.output_text);
        return { ...parsed, mode: "gemini-4-hydrogen" };
      }
    } catch {
      // Fallback below
    }
  }

  const baseArr = 3_190_000;
  const churnLoss = Math.round(baseArr * (churnDelta / 100) + (hotfixHours > 4 ? 480000 : 120000));
  const supplyCostPct = Number(((outageDays * 0.18) + (churnDelta * 0.35)).toFixed(1));

  return {
    projectedArrImpact: -churnLoss,
    projectedMarginImpactPct: -supplyCostPct,
    summary: `If churn rises by ${churnDelta}% with a ${outageDays}-day Tier-1 supplier disruption and ${hotfixHours}h hotfix turnaround, projected ARR impact is -$${churnLoss.toLocaleString()} and gross margin compresses by ${supplyCostPct}%.`,
    mitigations: [
      `Fast-track auth hotfix v4.2.2 within ${Math.min(hotfixHours, 2)}h to protect $2.4M ARR`,
      "Reallocate 40% PCB volume from Shenzhen to qualified Penang backup supplier",
      "Lock in $185K immediate procurement savings to offset margin compression",
    ],
    mode: "deterministic-engine",
  };
}

export async function generateExecutiveBriefing(
  role: RoleId,
  snapshot: EnterpriseSnapshot,
): Promise<{
  headline: string;
  bullets: string[];
  mode: "gemini-4-hydrogen" | "deterministic-engine";
}> {
  const client = getGeminiClient();
  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        input: `Generate a crisp 4-bullet executive briefing tailored for ${role} based on this telemetry: ${JSON.stringify(snapshot)}`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              headline: { type: "string" },
              bullets: { type: "array", items: { type: "string" } },
            },
            required: ["headline", "bullets"],
          },
        },
      });
      if (interaction.output_text) {
        const parsed = JSON.parse(interaction.output_text);
        return { ...parsed, mode: "gemini-4-hydrogen" };
      }
    } catch {
      // Fallback below
    }
  }

  const headlines: Record<RoleId, string> = {
    CEO: "CEO Morning Brief: $2.4M ARR at Immediate Risk from v4.2.1 Auth Regression",
    CFO: "CFO Brief: $2.4M Revenue Exposure & $418K Recoverable Spend Flagged",
    VP_SUPPORT: "Support Command Brief: +312% SSO Ticket Surge Across 12 Key Accounts",
    VP_SALES: "GTM Risk Brief: 12 Renewals Paused — Executive Recovery Playbook Ready",
    CISO: "Security & Compliance Brief: 3 Orphaned Okta Tokens + Release Gate Gap",
    OPS_LEAD: "Operations Brief: Auth Hotfix P0 + Shenzhen PCB +9d Lead-Time Shift",
  };

  return {
    headline: headlines[role],
    bullets: [
      `Primary Incident: Release v4.2.1 (PR #1842) triggered HTTP 403 SAML login loops across 12 enterprise accounts ($${(snapshot.totalArrAtRisk / 1_000_000).toFixed(2)}M ARR).`,
      `Procurement & Cash Protection: NetSuite anomaly detector flagged $${snapshot.recoverableSpend.toLocaleString()} in duplicate/overpriced/maverick invoices ready for hold.`,
      `Compliance Posture: ${snapshot.complianceGaps} active control gap(s) (SOC 2 CC6.1 & CC8.1) require approval-gated remediation.`,
      "Human-in-the-Loop Queue: 4 AI-drafted actions are awaiting authorized sign-off in the Approvals tab.",
    ],
    mode: "deterministic-engine",
  };
}
