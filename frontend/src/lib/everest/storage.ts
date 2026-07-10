import { useSyncExternalStore } from "react";
import type { Profile, Goal, ProgressUpdate, Feedback, PDI, Approval, GoalTask, GoalChangeLog } from "./types";
import { GLOBAL_GOALS_SEED, isAllowedGlobalGoal } from "./global-goals";
import { allocateGoalId, normalizeAllGoalIds } from "./goal-ids";
import { removeAuditResultForGoal } from "./auditor/storage";
import { describeGoalChange, newChangeId } from "./goal-changes";

const KEYS = {
  profile: "everest.profile",
  goals: "everest.goals",
  updates: "everest.updates",
  feedbacks: "everest.feedbacks",
  pdis: "everest.pdis",
  approvals: "everest.approvals",
  settings: "everest.settings",
  goalChanges: "everest.goalChanges",
} as const;

export const STORAGE_KEYS = KEYS;

type Listener = () => void;
const listeners = new Set<Listener>();
function emit() {
  listeners.forEach((l) => l());
}
function subscribe(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function saveToStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  emit();
  window.dispatchEvent(new StorageEvent("storage", { key }));
}

export function getFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStorage<T>(key: string, fallback: T): T {
  const snap = useSyncExternalStore(
    (cb) => {
      const unsub = subscribe(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key || e.key === null) cb();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        unsub();
        window.removeEventListener("storage", onStorage);
      };
    },
    () => localStorage.getItem(key),
    () => null,
  );
  try {
    return snap ? (JSON.parse(snap) as T) : fallback;
  } catch {
    return fallback;
  }
}

// ---- Profile ----
export function getProfile(): Profile | null {
  return getFromStorage<Profile | null>(KEYS.profile, null);
}
export function saveProfile(p: Profile) {
  saveToStorage(KEYS.profile, p);
}
export function useProfile(): Profile | null {
  return useStorage<Profile | null>(KEYS.profile, null);
}

// ---- Goals ----
export function getGoals(): Goal[] {
  return getFromStorage<Goal[]>(KEYS.goals, []);
}
export function saveGoals(list: Goal[]) {
  saveToStorage(KEYS.goals, list);
}
export function useGoals(): Goal[] {
  return useStorage<Goal[]>(KEYS.goals, []);
}

function appendGoalChange(entry: Omit<GoalChangeLog, "id" | "createdAt">) {
  const list = getGoalChanges();
  list.unshift({
    ...entry,
    id: newChangeId(),
    createdAt: new Date().toISOString(),
  });
  saveGoalChanges(list.slice(0, 500));
}

export function upsertGoal(goal: Goal): Goal {
  const list = getGoals();
  const id = goal.id?.trim() ? goal.id.trim() : allocateGoalId(goal, list);
  const normalized: Goal = {
    ...goal,
    id,
    updatedAt: new Date().toISOString(),
    ...(goal.type === "organizacional" ? { smart: undefined } : {}),
  };
  const idx = list.findIndex((g) => g.id === normalized.id);
  const before = idx >= 0 ? list[idx] : null;
  if (idx >= 0) list[idx] = normalized;
  else list.push(normalized);
  saveGoals(list);
  appendGoalChange({
    goalId: normalized.id,
    goalName: normalized.name,
    ownerEmail: normalized.ownerEmail,
    action: before ? "updated" : "created",
    summary: describeGoalChange(before, normalized),
  });
  return normalized;
}
export function updateGoal(id: string, patch: Partial<Goal>) {
  const list = getGoals();
  const before = list.find((g) => g.id === id);
  if (!before) return;
  const after = { ...before, ...patch, updatedAt: new Date().toISOString() };
  saveGoals(list.map((g) => (g.id === id ? after : g)));
  appendGoalChange({
    goalId: after.id,
    goalName: after.name,
    ownerEmail: after.ownerEmail,
    action: "updated",
    summary: describeGoalChange(before, after),
  });
}
export function deleteGoal(id: string) {
  const goal = getGoals().find((g) => g.id === id);
  if (goal) {
    appendGoalChange({
      goalId: goal.id,
      goalName: goal.name,
      ownerEmail: goal.ownerEmail,
      action: "deleted",
      summary: describeGoalChange(goal, null),
    });
  }
  saveGoals(getGoals().filter((g) => g.id !== id));
  saveUpdates(getUpdates().filter((u) => u.goalId !== id));
  removeAuditResultForGoal(id);
}

// ---- Updates ----
export function getUpdates(): ProgressUpdate[] {
  return getFromStorage<ProgressUpdate[]>(KEYS.updates, []);
}
export function saveUpdates(list: ProgressUpdate[]) {
  saveToStorage(KEYS.updates, list);
}
export function useUpdates(): ProgressUpdate[] {
  return useStorage<ProgressUpdate[]>(KEYS.updates, []);
}
export function addUpdate(u: ProgressUpdate) {
  saveUpdates([u, ...getUpdates()]);
}

// ---- Goal change log ----
export function getGoalChanges(): GoalChangeLog[] {
  return getFromStorage<GoalChangeLog[]>(KEYS.goalChanges, []);
}
export function saveGoalChanges(list: GoalChangeLog[]) {
  saveToStorage(KEYS.goalChanges, list);
}
export function useGoalChanges(): GoalChangeLog[] {
  return useStorage<GoalChangeLog[]>(KEYS.goalChanges, []);
}

// ---- Feedbacks ----
export function getFeedbacks(): Feedback[] {
  return getFromStorage<Feedback[]>(KEYS.feedbacks, []);
}
export function useFeedbacks(): Feedback[] {
  return useStorage<Feedback[]>(KEYS.feedbacks, []);
}
export function addFeedback(f: Feedback) {
  saveToStorage(KEYS.feedbacks, [f, ...getFeedbacks()]);
}

// ---- PDI ----
export function getPDIs(): PDI[] {
  return getFromStorage<PDI[]>(KEYS.pdis, []);
}
export function usePDIs(): PDI[] {
  return useStorage<PDI[]>(KEYS.pdis, []);
}
export function addPDI(p: PDI) {
  saveToStorage(KEYS.pdis, [p, ...getPDIs()]);
}
export function updatePDI(id: string, patch: Partial<PDI>) {
  saveToStorage(
    KEYS.pdis,
    getPDIs().map((p) => (p.id === id ? { ...p, ...patch } : p)),
  );
}
export function deletePDI(id: string) {
  saveToStorage(KEYS.pdis, getPDIs().filter((p) => p.id !== id));
}

// ---- Approvals ----
export function getApprovals(): Approval[] {
  return getFromStorage<Approval[]>(KEYS.approvals, []);
}
export function useApprovals(): Approval[] {
  return useStorage<Approval[]>(KEYS.approvals, []);
}
export function addApproval(a: Approval) {
  saveToStorage(KEYS.approvals, [a, ...getApprovals()]);
}

// ---- Utils ----
export function newId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function exportData() {
  return {
    profile: getProfile(),
    goals: getGoals(),
    updates: getUpdates(),
    feedbacks: getFeedbacks(),
    pdis: getPDIs(),
    approvals: getApprovals(),
    exportedAt: new Date().toISOString(),
  };
}

export function clearAllData() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  emit();
}

function defaultTasksForSeed(): GoalTask[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: newId("task"),
    title: `Task ${i + 1}`,
    status: "nao_iniciado",
    createdAt: new Date().toISOString(),
  }));
}

function remapGoalIdReferences(idMap: Map<string, string>) {
  if (idMap.size === 0) return;

  const remap = (value?: string) => (value && idMap.has(value) ? idMap.get(value) : value);

  saveUpdates(getUpdates().map((u) => ({ ...u, goalId: remap(u.goalId) ?? u.goalId })));
  saveToStorage(
    KEYS.feedbacks,
    getFeedbacks().map((f) => ({ ...f, goalId: remap(f.goalId) })),
  );
  saveToStorage(
    KEYS.pdis,
    getPDIs().map((p) => ({ ...p, goalId: remap(p.goalId) })),
  );
  saveToStorage(
    KEYS.approvals,
    getApprovals().map((a) => ({ ...a, goalId: remap(a.goalId) ?? a.goalId })),
  );
}

// ---- Seed default global goals (idempotent) ----
function ensureGoalsHaveIds(goals: Goal[]): Goal[] {
  return goals.map((g) => (g.id?.trim() ? g : { ...g, id: allocateGoalId(g, goals) }));
}

function pruneExtraGlobalGoals(goals: Goal[]): { goals: Goal[]; changed: boolean } {
  const removedIds = new Set<string>();

  const withoutExtras = goals.filter((g) => {
    if (g.type !== "organizacional") return true;
    if (isAllowedGlobalGoal(g)) return true;
    removedIds.add(g.id);
    return false;
  });

  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const deduped = withoutExtras.filter((g) => {
    if (g.type !== "organizacional") return true;
    if (seenIds.has(g.id) || seenNames.has(g.name)) {
      removedIds.add(g.id);
      return false;
    }
    seenIds.add(g.id);
    seenNames.add(g.name);
    return true;
  });

  const withClearedRefs = deduped.map((g) => {
    if (g.parentGoalId && removedIds.has(g.parentGoalId)) {
      return { ...g, parentGoalId: undefined };
    }
    return g;
  });

  const changed =
    removedIds.size > 0 ||
    withClearedRefs.some((g, i) => g.parentGoalId !== deduped[i]?.parentGoalId);

  return { goals: withClearedRefs, changed };
}

export function seedDefaultGlobals(cycle = "2026") {
  let existing = ensureGoalsHaveIds(getGoals());
  let changed = false;

  const pruned = pruneExtraGlobalGoals(existing);
  existing = pruned.goals;
  changed = changed || pruned.changed;

  existing = existing.map((g) => {
    let next = g;
    if (!g.id?.trim()) {
      next = { ...next, id: allocateGoalId(g, existing) };
      changed = true;
    }
    if ((next.tasks?.length ?? 0) < 4) {
      next = { ...next, tasks: defaultTasksForSeed() };
      changed = true;
    }
    return next;
  });

  const normalized = normalizeAllGoalIds(existing);
  existing = normalized.goals;
  changed = changed || normalized.changed;
  if (normalized.changed) {
    remapGoalIdReferences(normalized.idMap);
  }

  const existingIds = new Set(existing.map((g) => g.id));
  const existingNames = new Set(existing.map((g) => g.name));
  const now = new Date().toISOString();

  const seeds: Goal[] = GLOBAL_GOALS_SEED.filter(
    (s) => !existingIds.has(s.id) && !existingNames.has(s.name),
  ).map((s) => {
    const base: Goal = {
      id: s.id,
      name: s.name,
      description: "Meta organizacional estratégica.",
      ownerEmail: "admin@loft.com.br",
      ownerName: "Loft",
      area: "Estratégia",
      team: "Diretoria",
      manager: "Diretoria",
      cycle,
      type: "organizacional",
      category: s.category,
      kpi: s.kpi,
      startValue: 0,
      currentValue: 0,
      targetValue: s.targetValue,
      unit: s.unit,
      deadline: `${cycle}-12-31`,
      weight: 1,
      confidence: "media",
      status: "aprovada",
      evidence: "",
      notes: "[seed]",
      createdAt: now,
      updatedAt: now,
      goalKind: "numerica",
      tasks: defaultTasksForSeed(),
      assignees: [],
    };
    return base;
  });

  if (changed || seeds.length) {
    const merged = [...existing, ...seeds];
    const finalNormalized = normalizeAllGoalIds(merged);
    if (finalNormalized.changed) {
      remapGoalIdReferences(finalNormalized.idMap);
    }
    saveGoals(finalNormalized.goals);
  }
}