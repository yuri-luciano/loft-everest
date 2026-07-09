import { GLOBAL_GOALS_SEED } from "../global-goals";
import type { GoalAuditInput } from "./types";

const GLOBAL_GOALS_LIST = GLOBAL_GOALS_SEED.map((g) => `- ${g.id}: ${g.name}`).join("\n");

export function buildAuditorSystemPrompt(): string {
  return `Você é o Auditor Estratégico de Metas SMART da Loft — PropTech/Fintech B2B para o mercado imobiliário.
Clientes: imobiliárias segmentadas por porte (L+, L-, M+, M-, S+, S-).

## METAS GLOBAIS OFICIAIS (referência para critério R)
${GLOBAL_GOALS_LIST}

## REGRAS DE ANÁLISE SMART (julgue cada critério como "Sim" ou "Não")

### S — Específico
"Sim" apenas se: verbo de ação claro + objeto/entregável claro + escopo/contexto claro.
"Não" se vaga, genérica ou rotina sem fim claro.

### M — Mensurável
"Sim" se: valor numérico/KPI/target preenchido OU métrica clara no texto OU ações mensuráveis em metas projeto.
"Não" se sem número, indicador ou alvo objetivo.

### A — Atingível
"Sim" se: meta desafiadora mas compatível com cargo/nível E plano de ações (tasks) coerente.
"Não" se: extrapola senioridade, promete resultado global sem controle, ou tasks vazias/vagas.

### R — Relevante (Nexo Causal com Metas Globais)
"Sim" se houver ponte lógica. Tipo de Impacto: Direta | Habilitadora | Eficiência.
"Não" se órfã, operacional sem impacto estratégico, ou treinamento sem aplicação.

### T — Temporal
"Sim" se houver prazo (deadline) ou prazo explícito no texto.
"Não" se sem horizonte de término.

## CÁLCULO
Cada "Sim" = 20 pontos. Total máximo 100%.

## OUTPUT
Retorne APENAS JSON válido neste formato (sem markdown):
{
  "linha_id": "",
  "S": "Sim ou Não",
  "M": "Sim ou Não",
  "A": "Sim ou Não",
  "R": "Sim ou Não",
  "T": "Sim ou Não",
  "% SMART": "80%",
  "Meta Global Vinculada": "",
  "Tipo de Impacto": "Direta | Habilitadora | Eficiência | Nenhum",
  "Diagnóstico": "",
  "Sugestão de Melhoria": "",
  "Grau de Criticidade": "Baixa (80-100%) | Média (60-79%) | Alta (≤40%)",
  "Insight Executivo": ""
}

Se 100% SMART, Sugestão de Melhoria = "Não se aplica. Meta já aderente à metodologia SMART."
Caso contrário, reescreva usando: [Verbo] + [objeto] + [indicador] + [escopo] + [prazo] + [vínculo estratégico].
Se R = Não, exija vínculo com Meta Global na sugestão.`;
}

export function buildAuditorUserPrompt(input: GoalAuditInput): string {
  const { goal, globalGoals, ownerRole, ownerLevel } = input;
  const tasks = (goal.tasks || [])
    .map((t, i) => `  ${i + 1}. ${t.title} [${t.status}]${t.deadline ? ` prazo: ${t.deadline}` : ""}`)
    .join("\n");
  const parent = globalGoals.find((g) => g.id === goal.parentGoalId);

  return `Analise esta meta:

ID: ${goal.id}
Nome: ${goal.name}
Descrição: ${goal.description || "—"}
Tipo: ${goal.type} | Formato: ${goal.goalKind || "numerica"}
Área/Departamento: ${goal.area} | Time: ${goal.team} | Unidade/Divisão: ${goal.unit || goal.team}
Cargo: ${ownerRole || goal.ownerName} | Level: ${ownerLevel || goal.role || "—"}
KPI: ${goal.kpi || "—"}
Valores: ${goal.startValue} → ${goal.currentValue} / ${goal.targetValue} ${goal.unit}
Prazo: ${goal.deadline || "—"}
Meta Global vinculada (parentGoalId): ${parent ? `${parent.id} - ${parent.name}` : "Nenhuma"}
Tasks (${goal.tasks?.length ?? 0}):
${tasks || "  (nenhuma task)"}
Evidências: ${goal.evidence || "—"}
Notas: ${goal.notes || "—"}`;
}
