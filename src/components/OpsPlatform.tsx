"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  FileCheck2,
  FileSpreadsheet,
  Layers,
  Lock,
  Play,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { ROLES, getRoleMeta } from "@/lib/rbac";
import type { RoleId } from "@/lib/types";
import { BoardReportDialog } from "./BoardReportDialog";
import { EvidenceDialog, type IncidentItem, type SignalItem } from "./EvidenceDialog";

export interface OverviewPayload {
  role: RoleId;
  departments: Array<{
    id: string;
    department: string;
    label: string;
    healthScore: number;
    trend: string;
    activeAlerts: number;
    kpiName: string;
    kpiValue: string;
    kpiTarget: string;
    owner: string;
  }>;
  accounts: Array<{
    id: string;
    name: string;
    tier: string;
    arr: number;
    healthScore: number;
    churnRisk: number;
    owner: string;
    region: string;
    renewalDate: string;
    status: string;
    industry: string;
    openTicketsCount: number;
    lastSentiment: string;
  }>;
  signals: SignalItem[];
  incidents: IncidentItem[];
  approvals: Array<{
    id: string;
    incidentId: string | null;
    module: string;
    title: string;
    description: string;
    proposedAction: string;
    targetSystem: string;
    owner: string;
    urgency: string;
    expectedImpact: string;
    reasoning: string;
    status: string;
    requiredRole: string;
    decidedBy: string | null;
    decidedAt: string | null;
    createdAt: string;
  }>;
  invoices: Array<{
    id: string;
    vendorName: string;
    category: string;
    poNumber: string;
    amount: number;
    benchmarkAmount: number;
    variancePct: number;
    anomalyType: string;
    status: string;
    dueDate: string;
    notes: string;
  }>;
  financeRestricted: boolean;
  complianceControls: Array<{
    id: string;
    framework: string;
    controlCode: string;
    title: string;
    owner: string;
    status: string;
    evidenceCount: number;
    lastVerified: string;
    gapDetails: string;
    remediationPlan: string;
  }>;
  complianceRestricted: boolean;
  auditLogs: Array<{
    id: string;
    actor: string;
    actorRole: string;
    actionType: string;
    resource: string;
    dataSourcesUsed: string;
    details: string;
    timestamp: string;
  }>;
  geminiConfigured: boolean;
}

type TabId =
  | "command"
  | "escalations"
  | "procurement"
  | "compliance"
  | "approvals"
  | "modules";

const TWELVE_MODULES = [
  {
    id: 1,
    name: "AI Customer Escalation Predictor",
    status: "Live",
    description: "Predicts churn, refund risk, and executive escalations across tickets & CRM.",
    tab: "escalations" as TabId,
  },
  {
    id: 2,
    name: "AI Procurement & Spend Optimizer",
    status: "Live",
    description: "Detects duplicate invoices, overpriced vendors, and maverick spend.",
    tab: "procurement" as TabId,
  },
  {
    id: 3,
    name: "AI Compliance Evidence Manager",
    status: "Live",
    description: "Collects SOC 2, ISO 27001, GDPR, and HIPAA evidence with audit trails.",
    tab: "compliance" as TabId,
  },
  {
    id: 4,
    name: "AI Contract Intelligence",
    status: "Connector Ready",
    description: "Scans thousands of MSAs/SOWs for risky clauses, auto-renewals, and deviations.",
  },
  {
    id: 5,
    name: "AI Cybersecurity Response Agent",
    status: "Connector Ready",
    description: "Triages SIEM/Okta alerts, correlates threats, and drafts containment playbooks.",
  },
  {
    id: 6,
    name: "AI Workforce Planning Platform",
    status: "Connector Ready",
    description: "Forecasts hiring demand, skill shortages, burnout risk, and staffing gaps.",
  },
  {
    id: 7,
    name: "AI Supply-Chain Risk Command",
    status: "Connector Ready",
    description: "Tracks Tier-1/2 suppliers, port congestion, stockouts, and lead-time shocks.",
  },
  {
    id: 8,
    name: "AI Knowledge Loss Prevention",
    status: "Connector Ready",
    description: "Captures tribal expertise from meetings, docs, and offboarding employees.",
  },
  {
    id: 9,
    name: "AI Meeting-to-Execution System",
    status: "Connector Ready",
    description: "Converts executive meetings into owners, deadlines, and stalled-decision alerts.",
  },
  {
    id: 10,
    name: "AI Sales Proposal Engine",
    status: "Connector Ready",
    description: "Drafts approved RFP responses, security questionnaires, and enterprise decks.",
  },
  {
    id: 11,
    name: "AI Quality-Control Vision",
    status: "Connector Ready",
    description: "Real-time camera defect, PPE safety, and packaging error detection.",
  },
  {
    id: 12,
    name: "AI Financial Close Copilot",
    status: "Connector Ready",
    description: "Reconciles month-end GL variances, missing receipts, and accrual anomalies.",
  },
];

export function OpsPlatform({ initialData }: { initialData: OverviewPayload }) {
  const [data, setData] = useState<OverviewPayload>(initialData);
  const [activeTab, setActiveTab] = useState<TabId>("command");
  const [tabDirection, setTabDirection] = useState<"forward" | "backward">("forward");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number }>({
    left: 0,
    width: 0,
  });
  const [loadingRole, setLoadingRole] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentItem | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // NL Analytics Copilot
  const [question, setQuestion] = useState(
    "Why are enterprise complaints rising and how much ARR is at risk?",
  );
  const [nlLoading, setNlLoading] = useState(false);
  const [nlResult, setNlResult] = useState<{
    answer: string;
    citedSources: string[];
    mode: string;
  } | null>(null);

  // Executive Briefing
  const [briefingLoading, setBriefingLoading] = useState(false);
  const [briefing, setBriefing] = useState<{
    headline: string;
    bullets: string[];
    mode: string;
  } | null>(null);

  // Scenario Simulator
  const [churnDeltaPct, setChurnDeltaPct] = useState(5);
  const [supplierOutageDays, setSupplierOutageDays] = useState(14);
  const [hotfixHours, setHotfixHours] = useState(2);
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<{
    projectedArrImpact: number;
    projectedMarginImpactPct: number;
    summary: string;
    mitigations: string[];
    mode: string;
  } | null>(null);

  const roleMeta = useMemo(() => getRoleMeta(data.role), [data.role]);

  const tabOrder: TabId[] = useMemo(
    () => ["command", "escalations", "procurement", "compliance", "approvals", "modules"],
    [],
  );

  function switchTab(nextTab: TabId) {
    if (nextTab === activeTab) return;
    const prevIdx = tabOrder.indexOf(activeTab);
    const nextIdx = tabOrder.indexOf(nextTab);
    setTabDirection(nextIdx >= prevIdx ? "forward" : "backward");
    setActiveTab(nextTab);
  }

  useEffect(() => {
    const el = tabRefs.current[activeTab];
    if (!el) return;
    setIndicatorStyle({ left: el.offsetLeft, width: el.offsetWidth });
  }, [activeTab, data]);

  const metrics = useMemo(() => {
    const atRiskAccounts = data.accounts.filter((a) => a.churnRisk >= 50);
    const totalArrAtRisk = atRiskAccounts.reduce((s, a) => s + a.arr, 0);
    const pendingApprovals = data.approvals.filter((a) => a.status === "pending").length;
    const recoverableSpend = data.invoices
      .filter((i) => i.anomalyType !== "normal" && i.status !== "approved")
      .reduce((s, i) => s + Math.max(0, i.amount - i.benchmarkAmount), 0);
    const openGaps = data.complianceControls.filter((c) => c.status !== "compliant").length;
    return {
      atRiskCount: atRiskAccounts.length,
      totalArrAtRisk,
      pendingApprovals,
      recoverableSpend,
      openGaps,
    };
  }, [data]);

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  }

  async function refreshOverview(role: RoleId) {
    setLoadingRole(true);
    try {
      const res = await fetch(`/api/overview?role=${role}`);
      const json = (await res.json()) as OverviewPayload;
      setData(json);
    } finally {
      setLoadingRole(false);
    }
  }

  async function handleRoleChange(newRole: RoleId) {
    setBriefing(null);
    await refreshOverview(newRole);
    showToast("ok", `Switched permission context to ${getRoleMeta(newRole).label}`);
  }

  async function handleAskAnalytics(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setNlLoading(true);
    try {
      const res = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, role: data.role }),
      });
      const json = await res.json();
      setNlResult(json);
      await refreshOverview(data.role);
    } finally {
      setNlLoading(false);
    }
  }

  async function handleGenerateBriefing() {
    setBriefingLoading(true);
    try {
      const res = await fetch("/api/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: data.role }),
      });
      const json = await res.json();
      setBriefing(json);
      await refreshOverview(data.role);
    } finally {
      setBriefingLoading(false);
    }
  }

  async function handleSimulate() {
    setSimLoading(true);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario: `Churn +${churnDeltaPct}%, Supplier Outage ${supplierOutageDays}d, Hotfix ${hotfixHours}h`,
          churnDeltaPct,
          supplierOutageDays,
          hotfixHours,
          role: data.role,
        }),
      });
      const json = await res.json();
      setSimResult(json);
      await refreshOverview(data.role);
    } finally {
      setSimLoading(false);
    }
  }

  async function handleApprovalDecision(id: string, decision: "approved" | "rejected") {
    const res = await fetch(`/api/approvals/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, role: data.role }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "Permission denied");
      await refreshOverview(data.role);
      return;
    }
    showToast("ok", `Action ${decision.toUpperCase()} and logged to governance trail.`);
    await refreshOverview(data.role);
  }

  async function handleInvoiceAction(id: string, status: "blocked" | "approved") {
    const res = await fetch(`/api/invoices/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, role: data.role }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast("err", json.error || "Permission denied");
      return;
    }
    showToast("ok", `Invoice ${id} marked ${status.toUpperCase()}.`);
    await refreshOverview(data.role);
  }

  const boardReportMarkdown = useMemo(() => {
    if (!reportOpen) return "";
    const topIncident = data.incidents[0];
    return `# NexusOps AI — Executive Operations Report
Generated: ${new Date().toISOString()}
Viewer Role: ${roleMeta.label} (${roleMeta.actorName})

## Executive Summary
- Total ARR at Risk: $${(metrics.totalArrAtRisk / 1_000_000).toFixed(2)}M (${metrics.atRiskCount} accounts)
- Recoverable Procurement Spend: $${metrics.recoverableSpend.toLocaleString()}
- Open Compliance Control Gaps: ${metrics.openGaps}
- Pending Human-Approved Actions: ${metrics.pendingApprovals}

## Top Correlated Incident
${topIncident ? `### ${topIncident.title}\n${topIncident.rootCauseSummary}` : "No active critical incidents."}

## Department Health
${data.departments
  .map((d) => `- **${d.label}**: ${d.healthScore}/100 (${d.kpiName}: ${d.kpiValue} vs target ${d.kpiTarget})`)
  .join("\n")}
`;
  }, [data, metrics, roleMeta]);

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-slate-100">
      {/* Top Executive Command Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#090d16]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-600 text-white font-bold">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-base font-semibold tracking-tight text-white">
                  NexusOps AI
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {data.geminiConfigured ? "Gemini 4 Hydrogen Live" : "Telemetry Engine"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Enterprise Operations Intelligence · Unified Control Center
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#111622] px-3 py-1.5 text-xs transition-colors hover:border-slate-600">
              <Lock className="h-3.5 w-3.5 text-indigo-400" />
              <span className="text-slate-400 hidden sm:inline">RBAC View:</span>
              <select
                aria-label="Select permission-aware role"
                value={data.role}
                disabled={loadingRole}
                onChange={(e) => handleRoleChange(e.target.value as RoleId)}
                className="bg-transparent font-medium text-white focus:outline-none cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#111622] text-white">
                    {r.id} — {r.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111622] px-3 py-1.5 text-xs font-medium text-slate-100 transition-all hover:bg-slate-800 active:scale-[0.98]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-indigo-400" />
              <span>Export Board Report</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <nav
            role="tablist"
            aria-label="Platform workspaces"
            className="no-scrollbar relative flex items-center gap-1 overflow-x-auto pb-2"
          >
            {indicatorStyle.width > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-2 rounded-lg border border-indigo-500/35 bg-indigo-600/15 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateX(${indicatorStyle.left}px)`,
                  width: `${indicatorStyle.width}px`,
                }}
              />
            )}
            {(
              [
                { id: "command", label: "Command Center", icon: Activity },
                { id: "escalations", label: "Revenue & Escalations", icon: AlertOctagon },
                { id: "procurement", label: "Procurement & Spend", icon: DollarSign },
                { id: "compliance", label: "Compliance & Audit", icon: ShieldCheck },
                { id: "approvals", label: `Approvals (${metrics.pendingApprovals}) & Simulator`, icon: CheckCircle2 },
                { id: "modules", label: "12-Module Suite", icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[tab.id] = node;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => switchTab(tab.id)}
                  className={`relative z-10 inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 active:scale-[0.98] ${
                    selected
                      ? "text-indigo-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className={`animate-toast fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm shadow-xl ${
            toast.type === "err"
              ? "border-rose-500/40 bg-rose-950/95 text-rose-100"
              : "border-emerald-500/40 bg-emerald-950/95 text-emerald-100"
          }`}
        >
          {toast.text}
        </div>
      )}

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6 space-y-6">
        {/* Top KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="animate-enter rounded-xl border border-slate-800 bg-[#111622] p-4 transition-colors hover:border-slate-700">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Revenue-Risk Radar</span>
              <AlertTriangle className="h-4 w-4 text-rose-500" />
            </div>
            <div className="mt-2 text-2xl font-semibold tabular-nums text-rose-400">
              ${(metrics.totalArrAtRisk / 1_000_000).toFixed(2)}M ARR
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {metrics.atRiskCount} enterprise accounts flagged high churn risk
            </div>
          </div>

          <div
            className="animate-enter rounded-xl border border-slate-800 bg-[#111622] p-4 transition-colors hover:border-slate-700"
            style={{ animationDelay: "50ms" }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Recoverable Spend</span>
              <DollarSign className="h-4 w-4 text-indigo-400" />
            </div>
            <div
              className={`mt-2 text-2xl font-semibold tabular-nums ${
                data.financeRestricted
                  ? "text-slate-400"
                  : metrics.recoverableSpend > 0
                    ? "text-rose-400"
                    : "text-emerald-400"
              }`}
            >
              {data.financeRestricted
                ? "Restricted"
                : `$${metrics.recoverableSpend.toLocaleString()}`}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {data.financeRestricted
                ? "Requires CEO / CFO / OPS_LEAD role"
                : "Duplicate, overpriced & maverick NetSuite invoices"}
            </div>
          </div>

          <div
            className="animate-enter rounded-xl border border-slate-800 bg-[#111622] p-4 transition-colors hover:border-slate-700"
            style={{ animationDelay: "100ms" }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Approval-Gated Actions</span>
              <CheckCircle2 className="h-4 w-4 text-indigo-400" />
            </div>
            <div
              className={`mt-2 text-2xl font-semibold tabular-nums ${
                metrics.pendingApprovals === 0 ? "text-emerald-400" : "text-white"
              }`}
            >
              {metrics.pendingApprovals} Pending
            </div>
            <div className="mt-1 text-xs text-slate-400">
              AI-drafted playbooks awaiting human sign-off
            </div>
          </div>

          <div
            className="animate-enter rounded-xl border border-slate-800 bg-[#111622] p-4 transition-colors hover:border-slate-700"
            style={{ animationDelay: "150ms" }}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Compliance & Governance</span>
              <ShieldAlert
                className={`h-4 w-4 ${metrics.openGaps > 0 ? "text-rose-500" : "text-emerald-500"}`}
              />
            </div>
            <div
              className={`mt-2 text-2xl font-semibold tabular-nums ${
                data.complianceRestricted
                  ? "text-slate-400"
                  : metrics.openGaps > 0
                    ? "text-rose-400"
                    : "text-emerald-400"
              }`}
            >
              {data.complianceRestricted ? "Restricted" : `${metrics.openGaps} Gaps`}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {data.auditLogs.length} immutable audit events recorded
            </div>
          </div>
        </section>

        <div
          key={activeTab}
          className={
            tabDirection === "forward" ? "animate-page-forward" : "animate-page-backward"
          }
        >

        {/* TAB 1: COMMAND CENTER */}
        {activeTab === "command" && (
          <div className="space-y-6">
            {/* Live Operations Map */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Live Operations Map · {roleMeta.scopeSummary}
                </h2>
                <span className="text-xs text-slate-400">
                  {data.departments.length} authorized department streams
                </span>
              </div>
              <div className="stagger-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.departments.map((dept) => {
                  const scoreColor =
                    dept.healthScore >= 80
                      ? "text-emerald-400"
                      : dept.healthScore >= 65
                        ? "text-indigo-300"
                        : "text-rose-400";
                  return (
                    <div
                      key={dept.id}
                      className="rounded-xl border border-slate-800 bg-[#111622] p-4 space-y-3 transition-colors hover:border-slate-700"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-white">{dept.label}</h3>
                          <p className="text-xs text-slate-400">Owner: {dept.owner}</p>
                        </div>
                        <div className={`text-xl font-semibold tabular-nums font-mono ${scoreColor}`}>
                          {dept.healthScore}
                          <span className="text-xs text-slate-500">/100</span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-700 ease-out ${
                            dept.healthScore >= 80
                              ? "bg-emerald-500"
                              : dept.healthScore >= 65
                                ? "bg-indigo-500"
                                : "bg-rose-500"
                          }`}
                          style={{ width: `${dept.healthScore}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-slate-400">
                          {dept.kpiName}:{" "}
                          <strong className="text-slate-100">{dept.kpiValue}</strong>{" "}
                          <span className="text-slate-500">(target {dept.kpiTarget})</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          {dept.trend === "down" ? (
                            <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
                          ) : (
                            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                          {dept.activeAlerts} alerts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Root-Cause Incidents + NL Copilot / Executive Briefing */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Early-Warning & Root-Cause Engine
                </h2>
                <div className="stagger-grid space-y-3">
                  {data.incidents.map((inc) => (
                    <article
                      key={inc.id}
                      className="rounded-xl border border-slate-800 bg-[#111622] p-4 space-y-3 transition-colors hover:border-slate-700"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-mono uppercase ${
                            inc.severity === "critical"
                              ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                              : "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                          }`}
                        >
                          {inc.severity} · {inc.department}
                        </span>
                        <span className="text-xs font-mono tabular-nums text-rose-400">
                          ${(inc.revenueAtRisk / 1_000_000).toFixed(2)}M exposure
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-white">{inc.title}</h3>
                      <p className="text-sm text-slate-300">{inc.rootCauseSummary}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <span className="text-xs text-slate-400">
                          Impacted accounts: {inc.affectedAccountsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedIncident(inc)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600/15 border border-indigo-500/30 px-3 py-1.5 text-xs font-medium text-indigo-300 transition-all hover:bg-indigo-600/25 active:scale-[0.98]"
                        >
                          <span>Inspect Causal Chain & Evidence</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 space-y-4">
                {/* Natural-Language Analytics */}
                <div className="rounded-xl border border-slate-800 bg-[#111622] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Bot className="h-4 w-4 text-indigo-400" />
                      <span>Natural-Language Analytics Copilot</span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{data.role}</span>
                  </div>
                  <form onSubmit={handleAskAnalytics} className="flex gap-2">
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask: Which regions missed targets and why?"
                      className="flex-1 rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={nlLoading}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{nlLoading ? "..." : "Ask"}</span>
                    </button>
                  </form>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Where are we leaking procurement spend?",
                      "What compliance gaps block SOC 2?",
                      "Which regions have highest churn risk?",
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuestion(preset)}
                        className="rounded-md border border-slate-800 bg-[#090d16] px-2 py-1 text-[11px] text-slate-400 transition-colors hover:border-slate-700 hover:text-indigo-300"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  {nlResult && (
                    <div className="animate-enter rounded-lg border border-slate-800 bg-[#090d16] p-3 space-y-2">
                      <p className="text-sm text-slate-200 leading-relaxed">{nlResult.answer}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span>Sources: {nlResult.citedSources.join(", ")}</span>
                        <span className="font-mono text-indigo-400">{nlResult.mode}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tailored Executive Briefing */}
                <div className="rounded-xl border border-slate-800 bg-[#111622] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                      <span>Executive Briefing ({data.role})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerateBriefing}
                      disabled={briefingLoading}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-white transition-all hover:bg-slate-700 active:scale-[0.98]"
                    >
                      <RefreshCw className={`h-3 w-3 ${briefingLoading ? "animate-spin" : ""}`} />
                      <span>Generate</span>
                    </button>
                  </div>
                  {briefing ? (
                    <div className="animate-enter space-y-2">
                      <div className="text-sm font-semibold text-indigo-300">{briefing.headline}</div>
                      <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                        {briefing.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Click Generate to synthesize a role-specific briefing from live Salesforce,
                      Zendesk, NetSuite, and Okta telemetry.
                    </p>
                  )}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: REVENUE & ESCALATIONS */}
        {activeTab === "escalations" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  AI Customer Escalation Predictor & Revenue-Risk Radar
                </h2>
                <p className="text-xs text-slate-400">
                  Correlates support ticket velocity, sentiment, and renewal windows across enterprise accounts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => switchTab("approvals")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Open Recovery Playbooks in Approvals</span>
              </button>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="accounts-table-caption"
              className="table-wrapper rounded-2xl border border-slate-800 bg-[#0f1624]"
            >
              <table className="ops-table text-left text-sm">
                <caption id="accounts-table-caption" className="sr-only">
                  Enterprise accounts ranked by churn risk and ARR exposure
                </caption>
                <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Region</th>
                    <th className="px-4 py-3">ARR</th>
                    <th className="px-4 py-3">Churn Risk</th>
                    <th className="px-4 py-3">Open Tickets</th>
                    <th className="px-4 py-3">Renewal</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {data.accounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-800/40">
                      <th className="px-4 py-3 font-medium text-white">
                        <div>{acc.name}</div>
                        <div className="text-xs font-normal text-slate-400">
                          {acc.tier} · {acc.owner}
                        </div>
                      </th>
                      <td data-label="Region" className="px-4 py-3 text-slate-300">
                        {acc.region}
                      </td>
                      <td data-label="ARR" className="px-4 py-3 font-mono text-white">
                        ${acc.arr.toLocaleString()}
                      </td>
                      <td data-label="Churn Risk" className="px-4 py-3 font-mono tabular-nums">
                        <span
                          className={
                            acc.churnRisk >= 75
                              ? "text-rose-400 font-semibold"
                              : acc.churnRisk >= 50
                                ? "text-indigo-300 font-medium"
                                : "text-emerald-400"
                          }
                        >
                          {acc.churnRisk}%
                        </span>
                      </td>
                      <td data-label="Open Tickets" className="px-4 py-3 text-slate-300">
                        {acc.openTicketsCount} ({acc.lastSentiment})
                      </td>
                      <td data-label="Renewal" className="px-4 py-3 font-mono text-xs text-slate-400">
                        {acc.renewalDate}
                      </td>
                      <td data-label="Status" className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-medium uppercase ${
                            acc.status === "escalated" || acc.status === "at_risk"
                              ? "bg-rose-500/15 text-rose-400"
                              : acc.status === "watch"
                                ? "bg-indigo-500/15 text-indigo-300"
                                : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: PROCUREMENT & SPEND */}
        {activeTab === "procurement" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                AI Procurement & Spend Optimizer
              </h2>
              <p className="text-xs text-slate-400">
                Audits NetSuite AP invoices against contract rate cards to stop duplicate payouts and maverick spend.
              </p>
            </div>

            {data.financeRestricted ? (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-200 flex items-center gap-3">
                <Lock className="h-5 w-5 shrink-0" />
                <span>
                  Permission-Aware Access: Financial invoice records are masked for{" "}
                  <strong>{data.role}</strong>. Switch to <strong>CEO</strong>,{" "}
                  <strong>CFO</strong>, or <strong>OPS_LEAD</strong> to inspect and block invoices.
                </span>
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="invoices-table-caption"
                className="table-wrapper rounded-2xl border border-slate-800 bg-[#0f1624]"
              >
                <table className="ops-table text-left text-sm">
                  <caption id="invoices-table-caption" className="sr-only">
                    Vendor invoices and anomaly detection status
                  </caption>
                  <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Vendor</th>
                      <th className="px-4 py-3">PO Number</th>
                      <th className="px-4 py-3">Billed</th>
                      <th className="px-4 py-3">Benchmark</th>
                      <th className="px-4 py-3">Anomaly</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {data.invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-800/40">
                        <th className="px-4 py-3 font-medium text-white">
                          <div>{inv.vendorName}</div>
                          <div className="text-xs font-normal text-slate-400">{inv.notes}</div>
                        </th>
                        <td data-label="PO Number" className="px-4 py-3 font-mono text-xs text-slate-300">
                          {inv.poNumber}
                        </td>
                        <td data-label="Billed" className="px-4 py-3 font-mono text-white">
                          ${inv.amount.toLocaleString()}
                        </td>
                        <td data-label="Benchmark" className="px-4 py-3 font-mono text-slate-400">
                          ${inv.benchmarkAmount.toLocaleString()}
                        </td>
                        <td data-label="Anomaly" className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-mono ${
                              inv.anomalyType === "normal"
                                ? "bg-slate-800 text-slate-300"
                                : "bg-rose-500/20 text-rose-300"
                            }`}
                          >
                            {inv.anomalyType} ({inv.variancePct > 0 ? `+${inv.variancePct}%` : `${inv.variancePct}%`})
                          </span>
                        </td>
                        <td data-label="Status" className="px-4 py-3 text-xs uppercase font-mono">
                          <span
                            className={
                              inv.status === "approved"
                                ? "text-emerald-400"
                                : inv.status === "flagged" || inv.status === "blocked"
                                  ? "text-rose-400"
                                  : "text-indigo-300"
                            }
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td data-label="Action" className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleInvoiceAction(inv.id, "blocked")}
                              className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
                            >
                              Hold/Block
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInvoiceAction(inv.id, "approved")}
                              className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/30"
                            >
                              Approve
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 4: COMPLIANCE & AUDIT */}
        {activeTab === "compliance" && (
          <div className="space-y-6">
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-white">
                AI Compliance Evidence Manager (SOC 2 · ISO 27001 · GDPR · HIPAA)
              </h2>
              {data.complianceRestricted ? (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm text-amber-200 flex items-center gap-3">
                  <Lock className="h-5 w-5 shrink-0" />
                  <span>
                    Compliance controls are restricted for <strong>{data.role}</strong>. Switch to{" "}
                    <strong>CEO</strong>, <strong>CFO</strong>, <strong>CISO</strong>, or{" "}
                    <strong>OPS_LEAD</strong>.
                  </span>
                </div>
              ) : (
                <div className="stagger-grid grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.complianceControls.map((ctrl) => (
                    <div
                      key={ctrl.id}
                      className="rounded-2xl border border-slate-800 bg-[#0f1624] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-cyan-300">
                          {ctrl.framework} · {ctrl.controlCode}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            ctrl.status === "compliant"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {ctrl.status}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white">{ctrl.title}</h3>
                      <p className="text-xs text-slate-300">{ctrl.gapDetails}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                        <span>Owner: {ctrl.owner}</span>
                        <span>{ctrl.evidenceCount} evidence artifacts</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Immutable Governance & Audit Log
              </h3>
              <div className="rounded-2xl border border-slate-800 bg-[#0f1624] divide-y divide-slate-800/80">
                {data.auditLogs.map((log) => (
                  <div key={log.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-medium text-white">
                        <span className="font-mono text-cyan-300 mr-2">[{log.actionType}]</span>
                        {log.actor} · <span className="text-slate-400">{log.resource}</span>
                      </div>
                      <div className="text-slate-400">{log.details}</div>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 shrink-0">
                      {log.dataSourcesUsed}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: APPROVALS & SCENARIO SIMULATOR */}
        {activeTab === "approvals" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 space-y-3">
              <h2 className="text-lg font-semibold text-white">
                Human-in-the-Loop Approval Controls
              </h2>
              <div className="stagger-grid space-y-3">
                {data.approvals.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-800 bg-[#0f1624] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono uppercase text-cyan-300">
                        {item.targetSystem} · Requires {item.requiredRole}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-mono uppercase ${
                          item.status === "pending"
                            ? "bg-amber-500/20 text-amber-300"
                            : item.status === "approved"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-300">{item.description}</p>
                    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5 text-xs font-mono text-slate-300">
                      Action: {item.proposedAction}
                    </div>
                    <div className="text-xs text-emerald-300">
                      Expected Impact: {item.expectedImpact}
                    </div>

                    {item.status === "pending" ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApprovalDecision(item.id, "approved")}
                          className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                        >
                          Approve & Execute
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApprovalDecision(item.id, "rejected")}
                          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400">
                        Decided by {item.decidedBy} at {item.decidedAt}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-800 bg-[#111622] p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-base font-semibold text-white">Scenario Simulator</h2>
                </div>
                <p className="text-xs text-slate-400">
                  Stress-test churn spikes, Tier-1 supplier outages, and hotfix turnaround times.
                </p>

                <div className="space-y-3 text-xs">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Churn Rate Delta</span>
                      <span className="font-mono text-indigo-300">+{churnDeltaPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={20}
                      value={churnDeltaPct}
                      onChange={(e) => setChurnDeltaPct(Number(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Shenzhen Supplier Outage</span>
                      <span className="font-mono text-indigo-300">{supplierOutageDays} days</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={45}
                      value={supplierOutageDays}
                      onChange={(e) => setSupplierOutageDays(Number(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Auth Hotfix Turnaround</span>
                      <span className="font-mono text-indigo-300">{hotfixHours} hours</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      value={hotfixHours}
                      onChange={(e) => setHotfixHours(Number(e.target.value))}
                      className="w-full accent-indigo-500"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSimulate}
                  disabled={simLoading}
                  className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-50"
                >
                  {simLoading ? "Running Simulation..." : "Run Impact Simulation"}
                </button>

                {simResult && (
                  <div className="animate-enter rounded-lg border border-slate-800 bg-[#090d16] p-3.5 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="text-[11px] text-slate-400">Projected ARR Impact</div>
                        <div className="text-base font-semibold tabular-nums text-rose-400">
                          -${Math.abs(simResult.projectedArrImpact).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">Gross Margin Impact</div>
                        <div className="text-base font-semibold tabular-nums text-rose-400">
                          {simResult.projectedMarginImpactPct}%
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300">{simResult.summary}</p>
                    <ul className="space-y-1 text-xs text-emerald-400 list-disc pl-4">
                      {simResult.mitigations.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 6: 12-MODULE SUITE */}
        {activeTab === "modules" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                12-Module Enterprise AI Suite
              </h2>
              <p className="text-xs text-slate-400">
                3 flagship modules are live with interactive SQLite + Gemini workflows; 9 additional domain modules are scaffolded in the unified data layer.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TWELVE_MODULES.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1624] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500">Module #{mod.id}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          mod.status === "Live"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {mod.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{mod.name}</h3>
                    <p className="text-xs text-slate-400">{mod.description}</p>
                  </div>
                  {mod.tab ? (
                    <button
                      type="button"
                      onClick={() => switchTab(mod.tab!)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      <FileCheck2 className="h-3.5 w-3.5" />
                      <span>Open Live Workspace</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-500">
                      Unified Telemetry Schema Ready
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        </div>
      </main>

      <EvidenceDialog
        incident={selectedIncident}
        signals={data.signals}
        onClose={() => setSelectedIncident(null)}
      />

      <BoardReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportMarkdown={boardReportMarkdown}
        roleLabel={roleMeta.label}
      />
    </div>
  );
}
