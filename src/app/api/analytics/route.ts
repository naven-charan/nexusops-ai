import { NextRequest, NextResponse } from "next/server";
import { runNaturalLanguageQuery } from "@/lib/ai";
import { getRoleMeta } from "@/lib/rbac";
import { buildSnapshot, recordAuditLog } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const question = String(body.question ?? "").trim();
  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  const roleMeta = getRoleMeta(body.role);
  const snapshot = await buildSnapshot(roleMeta.id as RoleId);
  const result = await runNaturalLanguageQuery(question, snapshot);

  await recordAuditLog({
    actor: roleMeta.actorName,
    actorRole: roleMeta.id,
    actionType: "query",
    resource: "Natural-Language Analytics",
    dataSourcesUsed: result.citedSources.join(", "),
    details: `Query: "${question}" (${result.mode})`,
  });

  return NextResponse.json(result);
}
