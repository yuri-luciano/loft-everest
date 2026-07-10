import { runGoalAudit, saveGoalWithAudit, buildGoalAuditInput } from "./auditor/audit-goal";
import { auditResultToSmartAnalysis } from "./auditor/audit-to-smart";
import { auditGoalFallback } from "./auditor/fallback-auditor";
import { mergeAuditResult } from "./auditor/storage";
import type { Goal, SmartAnalysis } from "./types";

export { buildGoalAuditInput, runGoalAudit, saveGoalWithAudit } from "./auditor/audit-goal";

/** Placeholder — global goals never receive SMART scoring. */
function globalGoalSmartStub(): SmartAnalysis {
  return {
    score: 0,
    scores: { S: 0, M: 0, A: 0, R: 0, T: 0 },
    diagnosis: "Metas globais não entram na análise SMART.",
    strengths: [],
    issues: [],
    suggestions: [],
    rewritten: "Não se aplica",
    classification: "fraca",
    hasParentGoal: false,
    analyzedAt: new Date().toISOString(),
    linkedGlobalGoal: "Nenhuma",
    impactType: "Nenhum",
    source: "fallback",
  };
}

/** AI-powered SMART analysis (Gemini with rules fallback on server). */
export async function analyzeSmartGoalWithAI(goal: Goal): Promise<SmartAnalysis> {
  if (goal.type === "organizacional") return globalGoalSmartStub();
  const audit = await runGoalAudit(goal);
  mergeAuditResult(audit);
  return auditResultToSmartAnalysis(audit, goal);
}

/** Synchronous local analysis using auditor rules (offline / seed). */
export function analyzeSmartGoalLocal(goal: Goal): SmartAnalysis {
  if (goal.type === "organizacional") return globalGoalSmartStub();
  return auditResultToSmartAnalysis(auditGoalFallback(buildGoalAuditInput(goal)), goal);
}

export async function analyzeAllGoalsWithAI(
  goals: Goal[],
  onProgress?: (done: number, total: number) => void,
): Promise<Map<string, SmartAnalysis>> {
  const map = new Map<string, SmartAnalysis>();
  const toAnalyze = goals.filter((g) => g.type !== "organizacional");

  for (let i = 0; i < toAnalyze.length; i++) {
    const g = toAnalyze[i];
    const smart = await analyzeSmartGoalWithAI(g);
    map.set(g.id, smart);
    onProgress?.(i + 1, toAnalyze.length);
  }
  return map;
}
