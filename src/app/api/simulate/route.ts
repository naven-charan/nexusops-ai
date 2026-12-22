import { NextRequest, NextResponse } from "next/server";
import { runScenarioSimulation } from "@/lib/ai";
import { getRoleMeta } from "@/lib/rbac";
import { buildSnapshot, recordAuditLog } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const scenario = String(body.scenario ?? "Custom Stress Test").trim();
  const roleMeta = getRoleMeta(body.role);
  const snapshot = await buildSnapshot(roleMeta.id as RoleId);

  const result = await runScenarioSimulation(
    scenario,
    {
      churnDeltaPct: Number(body.churnDeltaPct ?? 5),
      supplierOutageDays: Number(body.supplierOutageDays ?? 14),
      hotfixHours: Number(body.hotfixHours ?? 2),
    },
    snapshot,
  );

  await recordAuditLog({
    actor: roleMeta.actorName,
    actorRole: roleMeta.id,
    actionType: "simulation",
    resource: "Scenario Simulator",
    dataSourcesUsed: "Salesforce, NetSuite, SAP",
    details: `Simulated "${scenario}" -> Projected ARR impact: $${result.projectedArrImpact.toLocaleString()}`,
  });

  return NextResponse.json(result);
}
