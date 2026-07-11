import type { Goal, GoalStatus } from "./types";

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  rascunho: "Rascunho",
  enviada: "Aguardando aprovação",
  aprovada: "Aprovada",
  em_andamento: "Em andamento",
  em_risco: "Em risco",
  concluida: "Concluída",
  reprovada: "Reprovada",
  devolvida: "Devolvida",
};

export const OWNER_CHANGEABLE_GOAL_STATUSES: GoalStatus[] = [
  "aprovada",
  "em_andamento",
  "em_risco",
  "concluida",
];

export function canOwnerChangeGoalStatus(
  goal: Pick<Goal, "status" | "type">,
  isOwner: boolean,
): boolean {
  return (
    isOwner &&
    goal.type !== "organizacional" &&
    OWNER_CHANGEABLE_GOAL_STATUSES.includes(goal.status)
  );
}

export function goalStatusLabel(status: GoalStatus | string): string {
  return GOAL_STATUS_LABELS[status as GoalStatus] ?? status;
}
