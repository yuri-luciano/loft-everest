import type { Goal } from "../types";

export type SmartVerdict = "Sim" | "Não";
export type ImpactType = "Direta" | "Habilitadora" | "Eficiência" | "Nenhum";
export type CriticityLevel = "Baixa (80-100%)" | "Média (60-79%)" | "Alta (≤40%)";

export interface GoalAuditResult {
  linha_id: string;
  goalId: string;
  goalName: string;
  area: string;
  division: string;
  department: string;
  role: string;
  taskCount: number;
  S: SmartVerdict;
  M: SmartVerdict;
  A: SmartVerdict;
  R: SmartVerdict;
  T: SmartVerdict;
  smartPercent: number;
  metaGlobalVinculada: string;
  tipoImpacto: ImpactType;
  diagnostico: string;
  sugestaoMelhoria: string;
  grauCriticidade: CriticityLevel;
  insightExecutivo: string;
  analyzedAt: string;
  source: "gemini" | "fallback";
}

export interface GoalAuditInput {
  goal: Goal;
  globalGoals: Array<{ id: string; name: string }>;
  ownerRole?: string;
  ownerLevel?: string;
  aiConfig?: import("../ai-config/types").AiAuditorConfig;
}

export interface AuditSession {
  id: string;
  results: GoalAuditResult[];
  startedAt: string;
  completedAt: string;
}

export interface DivisionSummary {
  division: string;
  total: number;
  avgSmart: number;
  pct100: number;
  pctNoGlobal: number;
  S: { count: number; pct: number };
  M: { count: number; pct: number };
  A: { count: number; pct: number };
  R: { count: number; pct: number };
  T: { count: number; pct: number };
}

export interface DepartmentSummary extends DivisionSummary {
  department: string;
}

export interface DashboardMetrics {
  totalAudited: number;
  avgAdherence: number;
  count100: number;
  countBelow60: number;
  criticalBottleneck: { criterion: string; label: string; pct: number };
  leaderDept: string;
  riskDept: string;
  orphanGoals: number;
  criterionAdherence: Array<{ key: "S" | "M" | "A" | "R" | "T"; label: string; pct: number }>;
  scoreDistribution: Array<{ bucket: string; count: number }>;
  radarData: Array<{ criterion: string; value: number }>;
  criticityPie: Array<{ name: string; value: number }>;
}
