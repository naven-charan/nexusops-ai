import type { RoleId, RoleMeta } from "./types";

export const ROLES: RoleMeta[] = [
  {
    id: "CEO",
    label: "Chief Executive Officer",
    actorName: "Alex Mercer (CEO)",
    scopeSummary: "Full cross-enterprise visibility & executive override",
  },
  {
    id: "CFO",
    label: "Chief Financial Officer",
    actorName: "Sarah Chen (CFO)",
    scopeSummary: "Revenue risk, NetSuite spend, procurement & compliance",
  },
  {
    id: "VP_SUPPORT",
    label: "VP Customer Support",
    actorName: "Jordan Patel (VP Support)",
    scopeSummary: "Zendesk/Slack escalations, CSAT, account recovery",
  },
  {
    id: "VP_SALES",
    label: "VP Revenue & GTM",
    actorName: "Elena Rostova (VP Sales)",
    scopeSummary: "Salesforce pipeline, renewals & churn risk",
  },
  {
    id: "CISO",
    label: "Chief Information Security Officer",
    actorName: "Marcus Thorne (CISO)",
    scopeSummary: "Okta access governance, SOC 2 / ISO 27001, engineering",
  },
  {
    id: "OPS_LEAD",
    label: "VP Operations & Delivery",
    actorName: "Devon Brooks (Ops Lead)",
    scopeSummary: "Supply chain, Jira delivery, cross-functional ops",
  },
];

export function getRoleMeta(role: string | null | undefined): RoleMeta {
  return ROLES.find((r) => r.id === role) ?? ROLES[0];
}

export function canViewDepartment(role: RoleId, allowedRolesJson: string): boolean {
  if (role === "CEO") return true;
  try {
    const allowed = JSON.parse(allowedRolesJson) as string[];
    return allowed.includes(role);
  } catch {
    return true;
  }
}

export function canApproveAction(actorRole: RoleId, requiredRole: string): boolean {
  return actorRole === "CEO" || actorRole === requiredRole;
}

export function canViewFinancialDetails(role: RoleId): boolean {
  return role === "CEO" || role === "CFO" || role === "OPS_LEAD";
}

export function canViewComplianceDetails(role: RoleId): boolean {
  return role === "CEO" || role === "CFO" || role === "CISO" || role === "OPS_LEAD";
}
