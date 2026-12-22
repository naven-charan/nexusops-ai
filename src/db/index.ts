import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "aegisops.db");
const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");

export const db = drizzle(sqlite, { schema });

let initialized = false;

export function ensureDatabaseReady() {
  if (initialized) return;

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS department_health (
      id TEXT PRIMARY KEY,
      department TEXT NOT NULL,
      label TEXT NOT NULL,
      health_score INTEGER NOT NULL,
      trend TEXT NOT NULL,
      active_alerts INTEGER NOT NULL,
      kpi_name TEXT NOT NULL,
      kpi_value TEXT NOT NULL,
      kpi_target TEXT NOT NULL,
      owner TEXT NOT NULL,
      allowed_roles TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tier TEXT NOT NULL,
      arr INTEGER NOT NULL,
      health_score INTEGER NOT NULL,
      churn_risk INTEGER NOT NULL,
      owner TEXT NOT NULL,
      region TEXT NOT NULL,
      renewal_date TEXT NOT NULL,
      status TEXT NOT NULL,
      industry TEXT NOT NULL,
      open_tickets_count INTEGER NOT NULL,
      last_sentiment TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS signals (
      id TEXT PRIMARY KEY,
      source_system TEXT NOT NULL,
      department TEXT NOT NULL,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      metric_delta TEXT NOT NULL,
      account_id TEXT,
      timestamp TEXT NOT NULL,
      raw_ref TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      severity TEXT NOT NULL,
      status TEXT NOT NULL,
      revenue_at_risk INTEGER NOT NULL,
      affected_accounts_count INTEGER NOT NULL,
      root_cause_summary TEXT NOT NULL,
      root_cause_chain_json TEXT NOT NULL,
      evidence_ids_json TEXT NOT NULL,
      recommended_actions_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS approvals (
      id TEXT PRIMARY KEY,
      incident_id TEXT,
      module TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      proposed_action TEXT NOT NULL,
      target_system TEXT NOT NULL,
      owner TEXT NOT NULL,
      urgency TEXT NOT NULL,
      expected_impact TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      status TEXT NOT NULL,
      required_role TEXT NOT NULL,
      decided_by TEXT,
      decided_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS vendor_invoices (
      id TEXT PRIMARY KEY,
      vendor_name TEXT NOT NULL,
      category TEXT NOT NULL,
      po_number TEXT NOT NULL,
      amount INTEGER NOT NULL,
      benchmark_amount INTEGER NOT NULL,
      variance_pct REAL NOT NULL,
      anomaly_type TEXT NOT NULL,
      status TEXT NOT NULL,
      due_date TEXT NOT NULL,
      notes TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS compliance_controls (
      id TEXT PRIMARY KEY,
      framework TEXT NOT NULL,
      control_code TEXT NOT NULL,
      title TEXT NOT NULL,
      owner TEXT NOT NULL,
      status TEXT NOT NULL,
      evidence_count INTEGER NOT NULL,
      last_verified TEXT NOT NULL,
      gap_details TEXT NOT NULL,
      remediation_plan TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action_type TEXT NOT NULL,
      resource TEXT NOT NULL,
      data_sources_used TEXT NOT NULL,
      details TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
  `);

  initialized = true;
}
