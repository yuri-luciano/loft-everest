import type { Goal } from "./types";
import { GLOBAL_GOALS_SEED } from "./global-goals";

export type GoalIdPrefix = "G" | "P" | "N";

const PREFIX_PATTERN: Record<GoalIdPrefix, RegExp> = {
  G: /^G(\d+)$/,
  P: /^P(\d+)$/,
  N: /^N(\d+)$/,
};

export function getGoalIdPrefix(goal: Pick<Goal, "type" | "goalKind">): GoalIdPrefix {
  if (goal.type === "organizacional") return "G";
  if (goal.goalKind === "projeto") return "P";
  return "N";
}

export function getGoalClassificationLabel(goal: Pick<Goal, "type" | "goalKind">): string {
  if (goal.type === "organizacional") return "Global";
  if (goal.goalKind === "projeto") return "Projeto";
  return "Numérica";
}

export function isNumericGoal(goal: Pick<Goal, "type" | "goalKind">): boolean {
  return goal.type !== "organizacional" && goal.goalKind !== "projeto";
}

export type GoalClassificationTone = "global" | "numerica" | "projeto";

export function getGoalClassificationTone(goal: Pick<Goal, "type" | "goalKind">): GoalClassificationTone {
  if (goal.type === "organizacional") return "global";
  if (goal.goalKind === "projeto") return "projeto";
  return "numerica";
}

const CLASSIFICATION_TONE_CLASSES: Record<GoalClassificationTone, string> = {
  global: "border-emerald-900/35 bg-emerald-950/10 text-emerald-950",
  numerica: "border-red-900/35 bg-red-950/10 text-red-950",
  projeto: "border-[#fd7e49]/40 bg-[#fd7e49]/10 text-[#c35328]",
};

export function getGoalClassificationBadgeClass(goal: Pick<Goal, "type" | "goalKind">): string {
  return CLASSIFICATION_TONE_CLASSES[getGoalClassificationTone(goal)];
}

export function goalCreatedAtTimestamp(goal: Pick<Goal, "createdAt" | "updatedAt">): number {
  const iso = goal.createdAt || goal.updatedAt;
  return iso ? new Date(iso).getTime() : 0;
}

export function sortGoalsNewestFirst<T extends Pick<Goal, "createdAt" | "updatedAt">>(goals: T[]): T[] {
  return [...goals].sort((a, b) => goalCreatedAtTimestamp(b) - goalCreatedAtTimestamp(a));
}

export function isStructuredGoalId(id: string, prefix: GoalIdPrefix): boolean {
  return PREFIX_PATTERN[prefix].test(id);
}

export function nextSequentialGoalId(
  goals: Goal[],
  prefix: GoalIdPrefix,
  reserved = new Set<string>(),
): string {
  let max = 0;
  for (const g of goals) {
    const match = g.id.match(PREFIX_PATTERN[prefix]);
    if (match) max = Math.max(max, Number(match[1]));
  }
  for (const id of reserved) {
    const match = id.match(PREFIX_PATTERN[prefix]);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `${prefix}${max + 1}`;
}

export function allocateGoalId(goal: Goal, goals: Goal[], reserved = new Set<string>()): string {
  if (goal.type === "organizacional") {
    const seed = GLOBAL_GOALS_SEED.find((s) => s.name === goal.name);
    if (seed) return seed.id;
  }

  const prefix = getGoalIdPrefix(goal);
  if (goal.id?.trim() && isStructuredGoalId(goal.id, prefix) && !goals.some((g) => g.id === goal.id)) {
    return goal.id;
  }

  return nextSequentialGoalId(goals, prefix, reserved);
}

export function normalizeAllGoalIds(goals: Goal[]): { goals: Goal[]; idMap: Map<string, string>; changed: boolean } {
  const idMap = new Map<string, string>();
  const reserved = new Set<string>();

  const globals = goals
    .filter((g) => g.type === "organizacional")
    .sort((a, b) => {
      const ai = GLOBAL_GOALS_SEED.findIndex((s) => s.name === a.name || s.id === a.id);
      const bi = GLOBAL_GOALS_SEED.findIndex((s) => s.name === b.name || s.id === b.id);
      return (ai >= 0 ? ai : 999) - (bi >= 0 ? bi : 999);
    });

  const projects = goals
    .filter((g) => g.type !== "organizacional" && g.goalKind === "projeto")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const numeric = goals
    .filter((g) => g.type !== "organizacional" && g.goalKind !== "projeto")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (const g of globals) {
    const seed = GLOBAL_GOALS_SEED.find((s) => s.name === g.name);
    const targetId = seed?.id;
    if (!targetId || g.id === targetId) {
      reserved.add(g.id);
      continue;
    }
    idMap.set(g.id, targetId);
    reserved.add(targetId);
  }

  projects.forEach((g, index) => {
    const targetId = `P${index + 1}`;
    if (g.id === targetId) {
      reserved.add(g.id);
      return;
    }
    idMap.set(g.id, targetId);
    reserved.add(targetId);
  });

  numeric.forEach((g, index) => {
    const targetId = `N${index + 1}`;
    if (g.id === targetId) {
      reserved.add(g.id);
      return;
    }
    idMap.set(g.id, targetId);
    reserved.add(targetId);
  });

  if (idMap.size === 0) {
    return { goals, idMap, changed: false };
  }

  const updated = goals.map((g) => {
    const nextId = idMap.get(g.id) ?? g.id;
    const nextParent =
      g.parentGoalId && idMap.has(g.parentGoalId) ? idMap.get(g.parentGoalId) : g.parentGoalId;
    if (nextId === g.id && nextParent === g.parentGoalId) return g;
    return { ...g, id: nextId, parentGoalId: nextParent };
  });

  return { goals: updated, idMap, changed: true };
}
