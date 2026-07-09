import { useSyncExternalStore } from "react";
import type { Profile, Goal, ProgressUpdate, Feedback, PDI, Approval } from "./types";

const KEYS = {
  profile: "everest.profile",
  goals: "everest.goals",
  updates: "everest.updates",
  feedbacks: "everest.feedbacks",
  pdis: "everest.pdis",
  approvals: "everest.approvals",
  settings: "everest.settings",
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
export function upsertGoal(goal: Goal) {
  const list = getGoals();
  const idx = list.findIndex((g) => g.id === goal.id);
  if (idx >= 0) list[idx] = goal;
  else list.push(goal);
  saveGoals(list);
}
export function updateGoal(id: string, patch: Partial<Goal>) {
  const list = getGoals().map((g) =>
    g.id === id ? { ...g, ...patch, updatedAt: new Date().toISOString() } : g,
  );
  saveGoals(list);
}
export function deleteGoal(id: string) {
  saveGoals(getGoals().filter((g) => g.id !== id));
  saveUpdates(getUpdates().filter((u) => u.goalId !== id));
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

// ---- Seed default global goals (idempotent) ----
const SEED_GLOBALS: Array<{ name: string; category: Goal["category"]; kpi?: string }> = [
  { name: "Atingir 100% da Receita x BP", category: "receita", kpi: "Receita vs BP" },
  { name: "Atingir 100% do EBITDA x BP", category: "receita", kpi: "EBITDA vs BP" },
  { name: "Capacitar áreas parceiras para operar soluções com autonomia", category: "pessoas" },
  { name: "Evolução da Experiência das Áreas Parceiras e Efetividade das Soluções", category: "cliente" },
  { name: "Novos contratos de Fiança por imobiliária | L+/L-", category: "produto", kpi: "Contratos por imobiliária" },
];

export function seedDefaultGlobals(cycle = "2026") {
  const existing = getGoals();
  const alreadySeeded = existing.some((g) => g.type === "organizacional" && g.notes?.includes("[seed]"));
  if (alreadySeeded) return;
  const now = new Date().toISOString();
  const seeds: Goal[] = SEED_GLOBALS
    .filter((s) => !existing.some((g) => g.name === s.name))
    .map((s) => ({
      id: newId("goal"),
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
      kpi: s.kpi || "",
      startValue: 0,
      currentValue: 0,
      targetValue: 100,
      unit: "%",
      deadline: "2026-12-31",
      weight: 1,
      confidence: "media",
      status: "aprovada",
      evidence: "",
      notes: "[seed]",
      createdAt: now,
      updatedAt: now,
      goalKind: "numerica",
      assignees: [],
    }));
  if (seeds.length) saveGoals([...existing, ...seeds]);
}