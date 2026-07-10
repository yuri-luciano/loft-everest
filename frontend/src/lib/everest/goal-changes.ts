import type { Goal } from "./types";

export type { GoalChangeLog } from "./types";

const STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  enviada: "Aguardando aprovação",
  aprovada: "Aprovada",
  em_andamento: "Em andamento",
  em_risco: "Em risco",
  concluida: "Concluída",
  reprovada: "Reprovada",
  devolvida: "Devolvida",
};

function labelStatus(s: string) {
  return STATUS_LABELS[s] ?? s;
}

export function describeGoalChange(before: Goal | null, after: Goal | null): string {
  if (!before && after) return "Meta criada";
  if (before && !after) return "Meta excluída";
  if (!before || !after) return "Alteração registrada";

  const parts: string[] = [];
  if (before.name !== after.name) parts.push("nome");
  if (before.description !== after.description) parts.push("descrição");
  if (before.status !== after.status) {
    parts.push(`status (${labelStatus(before.status)} → ${labelStatus(after.status)})`);
  }
  if (before.kpi !== after.kpi) parts.push("KPI");
  if (before.deadline !== after.deadline) parts.push("prazo");
  if (before.parentGoalId !== after.parentGoalId) parts.push("vínculo com meta global");
  if (before.targetValue !== after.targetValue || before.currentValue !== after.currentValue) {
    parts.push("valores do indicador");
  }
  if (before.weight !== after.weight) parts.push("peso");
  if (before.type !== after.type) parts.push("tipo");
  if (before.category !== after.category) parts.push("categoria");
  if (JSON.stringify(before.tasks) !== JSON.stringify(after.tasks)) parts.push("tasks");
  if (before.notes !== after.notes) parts.push("observações");
  if (before.manager !== after.manager) parts.push("gestor");
  if ((before.smart?.score ?? null) !== (after.smart?.score ?? null)) {
    parts.push(`análise SMART (${before.smart?.score ?? "?"}% → ${after.smart?.score ?? "?"}%)`);
  }

  if (!parts.length) return "Meta atualizada";
  return `Alterado: ${parts.join(", ")}`;
}

export function newChangeId() {
  return `chg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
