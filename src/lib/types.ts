export type RoleId =
  | "CEO"
  | "CFO"
  | "VP_SUPPORT"
  | "VP_SALES"
  | "CISO"
  | "OPS_LEAD";

export interface RoleMeta {
  id: RoleId;
  label: string;
  actorName: string;
  scopeSummary: string;
}

export interface RootCauseStep {
  step: number;
  system: string;
  time: string;
  event: string;
  ref: string;
}

export interface EvidenceCitation {
  id: string;
  sourceSystem: string;
  title: string;
  rawRef: string;
  metricDelta: string;
}
