import type { Goal, SmartAnalysis } from "../types";
import type { GoalAuditResult, SmartVerdict } from "./types";

function inferDivision(goal: Goal): string {
  if (goal.unit?.trim()) return goal.unit;
  const area = goal.area.toLowerCase();
  if (/fintech|finance|pagamento|fiança/i.test(area)) return "Fintech";
  if (/saas|plataforma|produto|tech/i.test(area)) return "SaaS";
  if (/comercial|vendas|receita/i.test(area)) return "Commercial";
  if (/opera|ops|suporte/i.test(area)) return "Operations";
  if (/financ|ebitda|bp/i.test(area)) return "Corporate";
  return goal.team || "Não informado";
}

function verdictToScore(v: SmartVerdict): number {
  return v === "Sim" ? 100 : 0;
}

function buildStrengthsAndIssues(audit: GoalAuditResult): { strengths: string[]; issues: string[] } {
  const strengths: string[] = [];
  const issues: string[] = [];
  const labels: Array<[SmartVerdict, string]> = [
    [audit.S, "Específica (S)"],
    [audit.M, "Mensurável (M)"],
    [audit.A, "Atingível (A)"],
    [audit.R, "Relevante (R)"],
    [audit.T, "Temporal (T)"],
  ];
  for (const [v, label] of labels) {
    if (v === "Sim") strengths.push(`${label}: atende`);
    else issues.push(`${label}: não atende`);
  }
  return { strengths, issues };
}

export function auditResultToSmartAnalysis(audit: GoalAuditResult, goal: Goal): SmartAnalysis {
  const scores = {
    S: verdictToScore(audit.S),
    M: verdictToScore(audit.M),
    A: verdictToScore(audit.A),
    R: verdictToScore(audit.R),
    T: verdictToScore(audit.T),
  };
  const score = audit.smartPercent;
  const classification: SmartAnalysis["classification"] =
    score >= 90 ? "excelente" : score >= 75 ? "boa" : score >= 50 ? "media" : "fraca";
  const { strengths, issues } = buildStrengthsAndIssues(audit);
  const noSuggestion = audit.sugestaoMelhoria.startsWith("Não se aplica");

  return {
    score,
    scores,
    diagnosis: audit.diagnostico,
    strengths,
    issues,
    suggestions: noSuggestion ? [] : [audit.sugestaoMelhoria],
    rewritten: noSuggestion ? goal.name : audit.sugestaoMelhoria,
    classification,
    hasParentGoal: audit.R === "Sim",
    analyzedAt: audit.analyzedAt,
    verdicts: { S: audit.S, M: audit.M, A: audit.A, R: audit.R, T: audit.T },
    impactType: audit.tipoImpacto,
    linkedGlobalGoal: audit.metaGlobalVinculada,
    criticity: audit.grauCriticidade,
    executiveInsight: audit.insightExecutivo,
    source: audit.source,
  };
}

/** Rebuild auditor row from stored SMART data (no new AI call). */
export function smartAnalysisToAuditResult(goal: Goal): GoalAuditResult | null {
  const smart = goal.smart;
  if (!smart?.verdicts) return null;

  const { S, M, A, R, T } = smart.verdicts;
  return {
    linha_id: goal.id,
    goalId: goal.id,
    goalName: goal.name,
    area: goal.area,
    division: inferDivision(goal),
    department: goal.area || "Não informado",
    role: goal.ownerName,
    taskCount: goal.tasks?.length ?? 0,
    S,
    M,
    A,
    R,
    T,
    smartPercent: smart.score,
    metaGlobalVinculada: smart.linkedGlobalGoal || "Nenhuma",
    tipoImpacto: smart.impactType || "Nenhum",
    diagnostico: smart.diagnosis,
    sugestaoMelhoria: smart.rewritten,
    grauCriticidade: smart.criticity || "Alta (≤40%)",
    insightExecutivo: smart.executiveInsight || "",
    analyzedAt: smart.analyzedAt,
    source: smart.source || "fallback",
  };
}
