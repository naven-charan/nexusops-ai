import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { approvals } from "@/db/schema";
import { canApproveAction, getRoleMeta } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await req.json();
  const decision = body.decision as "approved" | "rejected" | "executed";
  if (!["approved", "rejected", "executed"].includes(decision)) {
    return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
  }

  const roleMeta = getRoleMeta(body.role);
  const rows = await db.select().from(approvals).where(eq(approvals.id, id));
  const item = rows[0];
  if (!item) {
    return NextResponse.json({ error: "Approval item not found" }, { status: 404 });
  }

  if (!canApproveAction(roleMeta.id as RoleId, item.requiredRole)) {
    await recordAuditLog({
      actor: roleMeta.actorName,
      actorRole: roleMeta.id,
      actionType: "policy_check",
      resource: item.id,
      dataSourcesUsed: "RBAC Policy Engine",
      details: `Blocked unauthorized ${decision} attempt on "${item.title}" (requires ${item.requiredRole})`,
    });
    return NextResponse.json(
      {
        error: `Permission denied: ${roleMeta.id} cannot decide actions requiring ${item.requiredRole} (or CEO override).`,
      },
      { status: 403 },
    );
  }

  const now = new Date().toISOString();
  await db
    .update(approvals)
    .set({
      status: decision,
      decidedBy: roleMeta.actorName,
      decidedAt: now,
    })
    .where(eq(approvals.id, id));

  await recordAuditLog({
    actor: roleMeta.actorName,
    actorRole: roleMeta.id,
    actionType: decision === "rejected" ? "rejection" : "approval",
    resource: `${item.targetSystem}:${item.id}`,
    dataSourcesUsed: item.targetSystem,
    details: `${decision.toUpperCase()} "${item.title}" -> ${item.proposedAction}`,
  });

  return NextResponse.json({ ok: true, id, status: decision, decidedBy: roleMeta.actorName, decidedAt: now });
}
