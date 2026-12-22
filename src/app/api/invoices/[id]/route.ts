import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { vendorInvoices } from "@/db/schema";
import { canViewFinancialDetails, getRoleMeta } from "@/lib/rbac";
import { recordAuditLog } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await req.json();
  const status = body.status as "blocked" | "approved" | "under_review";
  const roleMeta = getRoleMeta(body.role);

  if (!canViewFinancialDetails(roleMeta.id as RoleId)) {
    return NextResponse.json(
      { error: "Permission denied: Financial invoice actions require CEO, CFO, or OPS_LEAD." },
      { status: 403 },
    );
  }

  if (!["blocked", "approved", "under_review"].includes(status)) {
    return NextResponse.json({ error: "Invalid invoice status" }, { status: 400 });
  }

  await db.update(vendorInvoices).set({ status }).where(eq(vendorInvoices.id, id));

  await recordAuditLog({
    actor: roleMeta.actorName,
    actorRole: roleMeta.id,
    actionType: "execution",
    resource: `NetSuite:${id}`,
    dataSourcesUsed: "NetSuite AP",
    details: `Updated invoice ${id} status to ${status.toUpperCase()}`,
  });

  return NextResponse.json({ ok: true, id, status });
}
