import { NextRequest, NextResponse } from "next/server";
import { getRoleMeta } from "@/lib/rbac";
import { getEnterpriseOverview } from "@/lib/snapshot";
import type { RoleId } from "@/lib/types";

export async function GET(req: NextRequest) {
  const roleParam = req.nextUrl.searchParams.get("role");
  const roleMeta = getRoleMeta(roleParam);
  const data = await getEnterpriseOverview(roleMeta.id as RoleId);
  return NextResponse.json(data);
}
