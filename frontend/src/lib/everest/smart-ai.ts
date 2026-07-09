import { runGoalAudit, saveGoalWithAudit, buildGoalAuditInput } from "./auditor/audit-goal";
import { auditResultToSmartAnalysis } from "./auditor/audit-to-smart";
import { auditGoalFallback } from "./auditor/fallback-auditor";
import { mergeAuditResult } from "./auditor/storage";
import type { Goal, SmartAnalysis } from "./types";

export { buildGoalAuditInput, runGoalAudit, saveGoalWithAudit } from "./auditor/audit-goal";

/** AI-powered SMART analysis (Gemini with rules fallback on server). */
export async function analyzeSmartGoalWithAI(goal: Goal): Promise<SmartAnalysis> {
  const audit = await runGoalAudit(goal);
  if (goal.type !== "organizacional") {
    mergeAuditResult(audit);
  }
  return auditResultToSmartAnalysis(audit, goal);
}

/** Synchronous local analysis using auditor rules (offline / seed). */
export function analyzeSmartGoalLocal(goal: Goal): SmartAnalysis {
  return auditResultToSmartAnalysis(auditGoalFallback(buildGoalAuditInput(goal)), goal);
}

export async function analyzeAllGoalsWithAI(
  goals: Goal[],
  onProgress?: (done: number, total: number) => void,
): Promise<Map<string, SmartAnalysis>> {
  const map = new Map<string, SmartAnalysis>();
  const list = goals.filter((g) => g.type !== "organizacional" || goals.length === 1);
  const targets = goals.filter((g) => g.type !== "organizacional");
  const toAnalyze = targets.length ? targets : goals;

  for (let i = 0; i < toAnalyze.length; i++) {
    const g = toAnalyze[i];
    const smart = await analyzeSmartGoalWithAI(g);
    map.set(g.id, smart);
    onProgress?.(i + 1, toAnalyze.length);
  }
  return map;
}
