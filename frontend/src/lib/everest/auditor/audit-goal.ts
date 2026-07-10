import { analyzeGoalWithAuditor } from "./analyze-goal.server";
import { auditResultToSmartAnalysis } from "./audit-to-smart";
import { auditGoalFallback } from "./fallback-auditor";
import { mergeAuditResult } from "./storage";
import { upsertGoal } from "../storage";
import { getAiConfig } from "../ai-config/storage";
import { GLOBAL_GOALS_SEED } from "../global-goals";
import type { Goal } from "../types";
import type { GoalAuditInput, GoalAuditResult } from "./types";

export function buildGoalAuditInput(goal: Goal): GoalAuditInput {
  return {
    goal,
    globalGoals: GLOBAL_GOALS_SEED.map((g) => ({ id: g.id, name: g.name })),
    ownerRole: goal.ownerName,
    ownerLevel: goal.area,
    aiConfig: getAiConfig(),
  };
}

export async function runGoalAudit(goal: Goal): Promise<GoalAuditResult> {
  const input = buildGoalAuditInput(goal);
  try {
    return await analyzeGoalWithAuditor({ data: input });
  } catch {
    return auditGoalFallback(input, input.aiConfig);
  }
}

/** Persist goal; run SMART audit only for non-organizational goals. */
export async function saveGoalWithAudit(goal: Goal): Promise<Goal> {
  if (goal.type === "organizacional") {
    const { smart: _ignored, ...rest } = goal;
    return upsertGoal({ ...rest, smart: undefined, tasks: [] });
  }

  const audit = await runGoalAudit(goal);
  const smart = auditResultToSmartAnalysis(audit, goal);
  const saved = upsertGoal({ ...goal, smart });
  mergeAuditResult(audit);
  return saved;
}
