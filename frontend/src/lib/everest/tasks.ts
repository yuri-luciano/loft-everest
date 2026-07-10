import { newId } from "./storage";
import type { GoalTask, TaskStatus } from "./types";

export const MIN_GOAL_TASKS = 4;

export const TASK_LABELS: Record<TaskStatus, string> = {
  nao_iniciado: "Não iniciado",
  em_andamento: "Em andamento",
  cancelado: "Cancelado",
  concluido: "Concluído",
};

export function createDefaultTasks(count = MIN_GOAL_TASKS): GoalTask[] {
  return Array.from({ length: count }, () => ({
    id: newId("task"),
    title: "",
    status: "nao_iniciado" as TaskStatus,
    createdAt: new Date().toISOString(),
  }));
}

export function validateGoalTasks(tasks?: GoalTask[]): string | null {
  if (!tasks || tasks.length < MIN_GOAL_TASKS) {
    return `Preencha as ${MIN_GOAL_TASKS} tasks obrigatórias`;
  }
  if (tasks.some((t) => !t.title.trim())) {
    return `Preencha o título das ${MIN_GOAL_TASKS} tasks antes de continuar`;
  }
  return null;
}
