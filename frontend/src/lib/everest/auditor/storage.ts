import { useSyncExternalStore } from "react";
import type { AuditSession, GoalAuditResult } from "./types";

const KEY = "everest.auditor.session";

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuditSession(): AuditSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuditSession) : null;
  } catch {
    return null;
  }
}

export function saveAuditSession(session: AuditSession) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(session));
  emit();
}

export function clearAuditSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  emit();
}

export function mergeAuditResult(result: GoalAuditResult) {
  const now = new Date().toISOString();
  const session = getAuditSession() ?? {
    id: `audit_${Date.now()}`,
    results: [],
    startedAt: now,
    completedAt: now,
  };
  const results = session.results.filter((r) => r.goalId !== result.goalId);
  results.push(result);
  saveAuditSession({
    ...session,
    results,
    completedAt: now,
  });
}

export function removeAuditResultForGoal(goalId: string) {
  const session = getAuditSession();
  if (!session) return;
  const results = session.results.filter((r) => r.goalId !== goalId);
  if (results.length === session.results.length) return;
  saveAuditSession({
    ...session,
    results,
    completedAt: new Date().toISOString(),
  });
}

export function useAuditSession(): AuditSession | null {
  const snap = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null,
  );
  try {
    return snap ? (JSON.parse(snap) as AuditSession) : null;
  } catch {
    return null;
  }
}
