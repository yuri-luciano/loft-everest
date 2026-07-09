import type { GoalCategory, Unit } from "./types";

export type GlobalGoalSeed = {
  id: string;
  name: string;
  category: GoalCategory;
  kpi: string;
  unit: Unit;
  targetValue: number;
};

export const GLOBAL_GOALS_SEED: GlobalGoalSeed[] = [
  {
    id: "G1",
    name: "Atingir 100% da Receita x BP",
    category: "receita",
    kpi: "Receita vs BP",
    unit: "%",
    targetValue: 100,
  },
  {
    id: "G2",
    name: "Atingir 100% do EBITDA x BP",
    category: "receita",
    kpi: "EBITDA vs BP",
    unit: "%",
    targetValue: 100,
  },
  {
    id: "G3",
    name: "Novos contratos de Fiança por imobiliária | L+/L-",
    category: "produto",
    kpi: "Contratos de Fiança por imobiliária",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G4",
    name: "Novos contratos de Fiança por imobiliária | M+",
    category: "produto",
    kpi: "Contratos de Fiança por imobiliária",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G5",
    name: "Novos contratos de Fiança por imobiliária | M-/S+/S-",
    category: "produto",
    kpi: "Contratos de Fiança por imobiliária",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G6",
    name: "Número de Imobiliárias ativas em Fiança | L+/L-",
    category: "cliente",
    kpi: "Imobiliárias ativas em Fiança",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G7",
    name: "Número de Imobiliárias ativas em Fiança | M+",
    category: "cliente",
    kpi: "Imobiliárias ativas em Fiança",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G8",
    name: "Número de Imobiliárias ativas em Fiança | M-/S+/S-",
    category: "cliente",
    kpi: "Imobiliárias ativas em Fiança",
    unit: "quantidade",
    targetValue: 0,
  },
  {
    id: "G9",
    name: "Percentual de imobiliárias ativas com contratos de Fintech via SaS | L+/L-",
    category: "tecnologia",
    kpi: "Imobiliárias com Fintech via SaS",
    unit: "%",
    targetValue: 100,
  },
  {
    id: "G10",
    name: "Percentual de imobiliárias ativas com contratos de Fintech via SaS | M+",
    category: "tecnologia",
    kpi: "Imobiliárias com Fintech via SaS",
    unit: "%",
    targetValue: 100,
  },
  {
    id: "G11",
    name: "Percentual de imobiliárias ativas com contratos de Fintech via SaS | M-/S+/S-",
    category: "tecnologia",
    kpi: "Imobiliárias com Fintech via SaS",
    unit: "%",
    targetValue: 100,
  },
];

export const ALLOWED_GLOBAL_GOAL_IDS = new Set(GLOBAL_GOALS_SEED.map((s) => s.id));
export const ALLOWED_GLOBAL_GOAL_NAMES = new Set(GLOBAL_GOALS_SEED.map((s) => s.name));

export function isAllowedGlobalGoal(goal: { id: string; name: string }): boolean {
  return ALLOWED_GLOBAL_GOAL_IDS.has(goal.id) || ALLOWED_GLOBAL_GOAL_NAMES.has(goal.name);
}

export function globalGoalSortIndex(goal: { id: string; name: string }): number {
  const byId = GLOBAL_GOALS_SEED.findIndex((s) => s.id === goal.id);
  if (byId >= 0) return byId;
  const byName = GLOBAL_GOALS_SEED.findIndex((s) => s.name === goal.name);
  return byName >= 0 ? byName : 999;
}
