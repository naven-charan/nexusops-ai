import { desc } from "drizzle-orm";
import { db } from "@/db";
import {
  accounts,
  approvals,
  auditLogs,
  complianceControls,
  departmentHealth,
  incidents,
  signals,
  vendorInvoices,
} from "@/db/schema";
import { seedIfEmpty } from "@/db/seed";
import type { EnterpriseSnapshot } from "./ai";
import { canViewComplianceDetails, canViewDepartment, canViewFinancialDetails } from "./rbac";
import type { RoleId } from "./types";

export async function getEnterpriseOverview(role: RoleId) {
  await seedIfEmpty();

  const [
    deptRows,
    accountRows,
    signalRows,
    incidentRows,
    approvalRows,
    invoiceRows,
    complianceRows,
    auditRows,
  ] = await Promise.all([
    db.select().from(departmentHealth),
    db.select().from(accounts),
    db.select().from(signals),
    db.select().from(incidents),
    db.select().from(approvals),
    db.select().from(vendorInvoices),
    db.select().from(complianceControls),
    db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp)).limit(30),
  ]);

  const visibleDepartments = deptRows.filter((d) => canViewDepartment(role, d.allowedRoles));
  const showFinance = canViewFinancialDetails(role);
  const showCompliance = canViewComplianceDetails(role);

  return {
    role,
    departments: visibleDepartments,
    accounts: accountRows,
    signals: signalRows,
    incidents: incidentRows,
    approvals: approvalRows,
    invoices: showFinance ? invoiceRows : [],
    financeRestricted: !showFinance,
    complianceControls: showCompliance ? complianceRows : [],
    complianceRestricted: !showCompliance,
    auditLogs: auditRows,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
  };
}

export async function buildSnapshot(role: RoleId): Promise<EnterpriseSnapshot> {
  const overview = await getEnterpriseOverview(role);
  const atRiskAccounts = overview.accounts.filter((a) => a.churnRisk >= 50);
  const flaggedInvoices = overview.invoices.filter((i) => i.anomalyType !== "normal");
  const recoverableSpend = flaggedInvoices.reduce(
    (sum, i) => sum + Math.max(0, i.amount - i.benchmarkAmount),
    0,
  );
  const complianceGaps = overview.complianceControls.filter(
    (c) => c.status !== "compliant",
  ).length;

  return {
    role,
    totalArrAtRisk: atRiskAccounts.reduce((s, a) => s + a.arr, 0),
    atRiskAccountCount: atRiskAccounts.length,
    recoverableSpend,
    complianceGaps,
    incidents: overview.incidents.map((i) => ({
      id: i.id,
      title: i.title,
      severity: i.severity,
      revenueAtRisk: i.revenueAtRisk,
      rootCauseSummary: i.rootCauseSummary,
    })),
    accounts: overview.accounts.map((a) => ({
      name: a.name,
      arr: a.arr,
      churnRisk: a.churnRisk,
      region: a.region,
      status: a.status,
      openTicketsCount: a.openTicketsCount,
    })),
    flaggedInvoices: flaggedInvoices.map((i) => ({
      vendorName: i.vendorName,
      amount: i.amount,
      anomalyType: i.anomalyType,
      variancePct: i.variancePct,
    })),
    complianceControls: overview.complianceControls.map((c) => ({
      framework: c.framework,
      controlCode: c.controlCode,
      title: c.title,
      status: c.status,
      gapDetails: c.gapDetails,
    })),
  };
}

export async function recordAuditLog(entry: {
  actor: string;
  actorRole: string;
  actionType: string;
  resource: string;
  dataSourcesUsed: string;
  details: string;
}) {
  await db.insert(auditLogs).values({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
    timestamp: new Date().toISOString(),
  });
}
