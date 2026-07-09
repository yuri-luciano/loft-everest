import { generateSmartAnalysisWithAI } from "./ai";
import { getGoals, updateGoal } from "./storage";
import type { Goal } from "./types";

let syncInFlight = false;

/** Whether a goal needs (re)analysis with the AI auditor. */
export function goalNeedsSmartSync(goal: Goal): boolean {
  if (!goal.smart) return true;
  if (!goal.smart.source) return true;
  if (goal.smart.analyzedAt < goal.updatedAt) return true;
  return false;
}

/** Re-analyze all goals with AI and persist SMART scores. */
export async function syncAllGoalsSmartWithAI(
  onProgress?: (done: number, total: number) => void,
): Promise<number> {
  if (syncInFlight) return 0;
  syncInFlight = true;
  try {
    const goals = getGoals();
    const targets = goals.filter((g) => g.type !== "organizacional");
    const list = targets.length ? targets : goals;
    let updated = 0;

    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      const smart = await generateSmartAnalysisWithAI(g);
      updateGoal(g.id, { smart });
      updated++;
      onProgress?.(i + 1, list.length);
    }
    return updated;
  } finally {
    syncInFlight = false;
  }
}

/** Sync only goals missing or stale SMART analysis. */
export async function syncStaleGoalsSmartWithAI(
  onProgress?: (done: number, total: number) => void,
): Promise<number> {
  if (syncInFlight) return 0;
  syncInFlight = true;
  try {
    const goals = getGoals();
    const candidates = goals.filter((g) => g.type !== "organizacional" && goalNeedsSmartSync(g));
    const list = candidates.length ? candidates : goals.filter(goalNeedsSmartSync);
    let updated = 0;

    for (let i = 0; i < list.length; i++) {
      const g = list[i];
      const smart = await generateSmartAnalysisWithAI(g);
      updateGoal(g.id, { smart });
      updated++;
      onProgress?.(i + 1, list.length);
    }
    return updated;
  } finally {
    syncInFlight = false;
  }
}

export async function syncGoalSmartWithAI(goal: Goal): Promise<Goal> {
  const smart = await generateSmartAnalysisWithAI(goal);
  updateGoal(goal.id, { smart });
  return { ...goal, smart };
}
