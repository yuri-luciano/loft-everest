import { GLOBAL_GOALS_SEED } from "../global-goals";
import type { AiAuditorConfig } from "../ai-config/types";
import { DEFAULT_AI_CONFIG } from "../ai-config/defaults";
import type { GoalAuditInput } from "./types";

function globalGoalsList(): string {
  return GLOBAL_GOALS_SEED.map((g) => `- ${g.id}: ${g.name}`).join("\n");
}

export function buildAuditorSystemPrompt(config: AiAuditorConfig = DEFAULT_AI_CONFIG): string {
  const criteriaBlock = config.criteria
    .map(
      (c) => `### ${c.key} — ${c.title}
${c.simRule}
${c.naoRule}`,
    )
    .join("\n\n");

  const impactBlock = config.impactTypes
    .filter((i) => i.type !== "Nenhum")
    .map((i) => `- **${i.type}**: ${i.description}`)
    .join("\n");

  return `Você é o ${config.personaTitle} — ${config.personaDescription}

## METAS GLOBAIS OFICIAIS (referência para critério R)
${globalGoalsList()}

## REGRAS DE ANÁLISE SMART (julgue cada critério como "Sim" ou "Não")

${criteriaBlock}

## TIPOS DE IMPACTO (critério R)
${impactBlock}

## CÁLCULO
Cada "Sim" = ${config.pointsPerCriterion} pontos. Total máximo ${config.pointsPerCriterion * 5}%.

## GRAUS DE CRITICIDADE
${config.criticityBands.map((b) => `- ${b.label}: a partir de ${b.minPercent}%`).join("\n")}

## OUTPUT
Retorne APENAS JSON válido neste formato (sem markdown):
${config.outputJsonSchema}

Se 100% SMART, Sugestão de Melhoria = "${config.perfectSuggestion}"
${config.rewriteHint}
${config.rNaoHint}`;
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
Cargo: ${ownerRole || goal.ownerName} | Level: ${ownerLevel || goal.area || "—"}
KPI: ${goal.kpi || "—"}
Valores: ${goal.startValue} → ${goal.currentValue} / ${goal.targetValue} ${goal.unit}
Prazo: ${goal.deadline || "—"}
Meta Global vinculada (parentGoalId): ${parent ? `${parent.id} - ${parent.name}` : "Nenhuma"}
Tasks (${goal.tasks?.length ?? 0}):
${tasks || "  (nenhuma task)"}
Evidências: ${goal.evidence || "—"}
Notas: ${goal.notes || "—"}`;
}
