import type { Goal } from "./types";
import { analyzeSmartGoalLocal } from "./smart-ai";

/**
 * @deprecated Use analyzeSmartGoalWithAI for production. Sync rules-based alias for compatibility.
 */
export function analyzeSmartGoal(goal: Goal) {
  return analyzeSmartGoalLocal(goal);
}

export { analyzeSmartGoalWithAI, analyzeSmartGoalLocal, analyzeAllGoalsWithAI, buildGoalAuditInput } from "./smart-ai";

export function calculateProgress(g: Goal): number {
  if (g.goalKind === "projeto" && g.tasks && g.tasks.length > 0) {
    const done = g.tasks.filter((t) => t.status === "concluido").length;
    const active = g.tasks.filter((t) => t.status !== "cancelado").length;
    if (active === 0) return 0;
    return Math.round((done / active) * 100);
  }
  const start = g.startValue ?? 0;
  const end = g.targetValue ?? 0;
  const cur = g.currentValue ?? start;
  if (end === start) return g.status === "concluida" ? 100 : 0;
  const p = ((cur - start) / (end - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(p)));
}

export function calculateRisk(g: Goal): "baixo" | "medio" | "alto" {
  const progress = calculateProgress(g);
  const deadline = g.deadline ? new Date(g.deadline).getTime() : 0;
  const daysLeft = deadline ? (deadline - Date.now()) / 86_400_000 : 999;
  const smartScore = g.smart?.score ?? 100;
  if (g.status === "concluida") return "baixo";
  if (smartScore < 40 || daysLeft < 0) return "alto";
  if (smartScore < 60 || (daysLeft < 14 && progress < 50) || g.confidence === "baixa") return "alto";
  if (smartScore < 80 || (daysLeft < 30 && progress < 70)) return "medio";
  return "baixo";
}

export function daysSinceUpdate(g: Goal): number {
  const t = g.lastProgressAt || g.updatedAt;
  return Math.floor((Date.now() - new Date(t).getTime()) / 86_400_000);
}