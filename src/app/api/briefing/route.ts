import { NextRequest, NextResponse } from "next/server";
import { generateExecutiveBriefing } from "@/lib/ai";
import { getRoleMeta } from "@/lib/rbac";
import { buildSnapshot, recordAuditLog } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const roleMeta = getRoleMeta(body.role);
  const snapshot = await buildSnapshot(roleMeta.id as RoleId);
  const briefing = await generateExecutiveBriefing(roleMeta.id as RoleId, snapshot);

  await recordAuditLog({
    actor: roleMeta.actorName,
    actorRole: roleMeta.id,
    actionType: "briefing",
    resource: `${roleMeta.id} Executive Briefing`,
    dataSourcesUsed: "All Authorized Enterprise Systems",
    details: `Generated briefing: "${briefing.headline}"`,
  });

  return NextResponse.json(briefing);
}
