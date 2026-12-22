import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const departmentHealth = sqliteTable("department_health", {
  id: text("id").primaryKey(),
  department: text("department").notNull(),
  label: text("label").notNull(),
  healthScore: integer("health_score").notNull(),
  trend: text("trend").notNull(), // "up" | "down" | "stable"
  activeAlerts: integer("active_alerts").notNull(),
  kpiName: text("kpi_name").notNull(),
  kpiValue: text("kpi_value").notNull(),
  kpiTarget: text("kpi_target").notNull(),
  owner: text("owner").notNull(),
  allowedRoles: text("allowed_roles").notNull(), // JSON array of roles
});

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  tier: text("tier").notNull(), // "Enterprise" | "Strategic" | "Mid-Market"
  arr: integer("arr").notNull(), // USD
  healthScore: integer("health_score").notNull(),
  churnRisk: integer("churn_risk").notNull(), // 0-100
  owner: text("owner").notNull(),
  region: text("region").notNull(),
  renewalDate: text("renewal_date").notNull(),
  status: text("status").notNull(), // "at_risk" | "escalated" | "healthy" | "watch"
  industry: text("industry").notNull(),
  openTicketsCount: integer("open_tickets_count").notNull(),
  lastSentiment: text("last_sentiment").notNull(), // "negative" | "neutral" | "positive"
});

export const signals = sqliteTable("signals", {
  id: text("id").primaryKey(),
  sourceSystem: text("source_system").notNull(), // zendesk | salesforce | jira | slack | netsuite | okta | sap
  department: text("department").notNull(),
  severity: text("severity").notNull(), // critical | high | medium | low
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  metricDelta: text("metric_delta").notNull(),
  accountId: text("account_id"),
  timestamp: text("timestamp").notNull(),
  rawRef: text("raw_ref").notNull(),
});

export const incidents = sqliteTable("incidents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  department: text("department").notNull(),
  severity: text("severity").notNull(), // critical | high | medium | low
  status: text("status").notNull(), // open | investigating | mitigated | resolved
  revenueAtRisk: integer("revenue_at_risk").notNull(),
  affectedAccountsCount: integer("affected_accounts_count").notNull(),
  rootCauseSummary: text("root_cause_summary").notNull(),
  rootCauseChainJson: text("root_cause_chain_json").notNull(),
  evidenceIdsJson: text("evidence_ids_json").notNull(),
  recommendedActionsJson: text("recommended_actions_json").notNull(),
  createdAt: text("created_at").notNull(),
});

export const approvals = sqliteTable("approvals", {
  id: text("id").primaryKey(),
  incidentId: text("incident_id"),
  module: text("module").notNull(), // root_cause | escalation | procurement | compliance
  title: text("title").notNull(),
  description: text("description").notNull(),
  proposedAction: text("proposed_action").notNull(),
  targetSystem: text("target_system").notNull(), // Jira | Slack | ServiceNow | NetSuite | Salesforce
  owner: text("owner").notNull(),
  urgency: text("urgency").notNull(), // critical | high | medium
  expectedImpact: text("expected_impact").notNull(),
  reasoning: text("reasoning").notNull(),
  status: text("status").notNull(), // pending | approved | rejected | executed
  requiredRole: text("required_role").notNull(),
  decidedBy: text("decided_by"),
  decidedAt: text("decided_at"),
  createdAt: text("created_at").notNull(),
});

export const vendorInvoices = sqliteTable("vendor_invoices", {
  id: text("id").primaryKey(),
  vendorName: text("vendor_name").notNull(),
  category: text("category").notNull(),
  poNumber: text("po_number").notNull(),
  amount: integer("amount").notNull(),
  benchmarkAmount: integer("benchmark_amount").notNull(),
  variancePct: real("variance_pct").notNull(),
  anomalyType: text("anomaly_type").notNull(), // duplicate | overpriced | unapproved_vendor | maverick_spend | normal
  status: text("status").notNull(), // flagged | under_review | approved | blocked
  dueDate: text("due_date").notNull(),
  notes: text("notes").notNull(),
});

export const complianceControls = sqliteTable("compliance_controls", {
  id: text("id").primaryKey(),
  framework: text("framework").notNull(), // SOC 2 | ISO 27001 | GDPR | HIPAA
  controlCode: text("control_code").notNull(),
  title: text("title").notNull(),
  owner: text("owner").notNull(),
  status: text("status").notNull(), // compliant | gap_detected | pending_review
  evidenceCount: integer("evidence_count").notNull(),
  lastVerified: text("last_verified").notNull(),
  gapDetails: text("gap_details").notNull(),
  remediationPlan: text("remediation_plan").notNull(),
});

export const auditLogs = sqliteTable("audit_logs", {
  id: text("id").primaryKey(),
  actor: text("actor").notNull(),
  actorRole: text("actor_role").notNull(),
  actionType: text("action_type").notNull(),
  resource: text("resource").notNull(),
  dataSourcesUsed: text("data_sources_used").notNull(),
  details: text("details").notNull(),
  timestamp: text("timestamp").notNull(),
});
