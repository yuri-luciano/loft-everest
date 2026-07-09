import { GLOBAL_GOALS_SEED } from "../global-goals";
import type { Goal } from "../types";
import type { CriticityLevel, GoalAuditInput, GoalAuditResult, ImpactType, SmartVerdict } from "./types";

const ACTION_VERBS = [
  "aumentar", "reduzir", "lançar", "implementar", "otimizar", "elevar", "atingir",
  "expandir", "melhorar", "criar", "desenvolver", "entregar", "conquistar", "crescer",
];

const VAGUE_PATTERNS = [
  /fazer reuni/i, /melhorar processos/i, /acompanhar indicadores/i,
  /rotina/i, /genérico/i, /diversas atividades/i,
];

function verdict(v: boolean): SmartVerdict {
  return v ? "Sim" : "Não";
}

function scorePercent(s: SmartVerdict, m: SmartVerdict, a: SmartVerdict, r: SmartVerdict, t: SmartVerdict): number {
  return [s, m, a, r, t].filter((x) => x === "Sim").length * 20;
}

function criticity(pct: number): CriticityLevel {
  if (pct >= 80) return "Baixa (80-100%)";
  if (pct >= 60) return "Média (60-79%)";
  return "Alta (≤40%)";
}

function inferDivision(goal: Goal): string {
  if (goal.unit?.trim()) return goal.unit;
  const area = goal.area.toLowerCase();
  if (/fintech|finance|pagamento|fiança/i.test(area)) return "Fintech";
  if (/saas|plataforma|produto|tech/i.test(area)) return "SaaS";
  if (/comercial|vendas|receita/i.test(area)) return "Commercial";
  if (/opera|ops|suporte/i.test(area)) return "Operations";
  if (/financ|ebitda|bp/i.test(area)) return "Corporate";
  return goal.team || "Não informado";
}

function evaluateS(goal: Goal): SmartVerdict {
  const text = `${goal.name} ${goal.description}`.toLowerCase();
  const hasVerb = ACTION_VERBS.some((v) => text.includes(v));
  const hasObject = goal.name.trim().length >= 12;
  const hasScope = Boolean(goal.area || goal.team || goal.description.length > 20);
  const isVague = VAGUE_PATTERNS.some((p) => p.test(text));
  return verdict(hasVerb && hasObject && hasScope && !isVague);
}

function evaluateM(goal: Goal): SmartVerdict {
  const hasNumeric = goal.targetValue > 0 || goal.currentValue > 0;
  const hasKpi = Boolean(goal.kpi?.trim());
  const hasMetricInText = /\d+%|\d+\s*(contratos|imobiliárias|clientes|reais|r\$)/i.test(`${goal.name} ${goal.description}`);
  const projectTasks =
    goal.goalKind === "projeto" &&
    (goal.tasks || []).some((t) => t.title.trim().length > 3 && t.title !== "Nova task" && !/^Task \d+$/.test(t.title));
  return verdict(hasNumeric || hasKpi || hasMetricInText || projectTasks);
}

function evaluateA(goal: Goal, ownerLevel?: string): SmartVerdict {
  const tasks = goal.tasks || [];
  const meaningfulTasks = tasks.filter((t) => t.title.trim().length > 3 && !/^Task \d+$/.test(t.title));
  const hasPlan = meaningfulTasks.length >= 2;
  const overAmbitious = goal.type === "individual" && goal.targetValue >= 100 && goal.unit === "%" && !goal.parentGoalId;
  const level = (ownerLevel || "").toLowerCase();
  const juniorOverreach = /junior|estagi/i.test(level) && goal.weight >= 3;
  return verdict(hasPlan && !overAmbitious && !juniorOverreach);
}

function evaluateR(goal: Goal): { verdict: SmartVerdict; impact: ImpactType } {
  if (!goal.parentGoalId) return { verdict: "Não", impact: "Nenhum" };
  const parent = GLOBAL_GOALS_SEED.find((g) => g.id === goal.parentGoalId);
  if (!parent) return { verdict: "Não", impact: "Nenhum" };

  const text = `${goal.name} ${goal.description} ${goal.kpi}`.toLowerCase();
  if (/receita|ebitda|contrato|fiança|imobiliária|fintech/i.test(text)) {
    return { verdict: "Sim", impact: "Direta" };
  }
  if (/processo|dados|infra|tecnologia|plataforma|automação/i.test(text)) {
    return { verdict: "Sim", impact: "Habilitadora" };
  }
  if (/custo|eficiência|margem|otimizar|reduzir/i.test(text)) {
    return { verdict: "Sim", impact: "Eficiência" };
  }
  return { verdict: "Sim", impact: "Direta" };
}

function evaluateT(goal: Goal): SmartVerdict {
  return verdict(Boolean(goal.deadline?.trim()));
}

function buildSuggestion(goal: Goal, s: SmartVerdict, m: SmartVerdict, a: SmartVerdict, r: SmartVerdict, t: SmartVerdict, parentName: string): string {
  const pct = scorePercent(s, m, a, r, t);
  if (pct === 100) return "Não se aplica. Meta já aderente à metodologia SMART.";

  const verb = ACTION_VERBS.find((v) => goal.name.toLowerCase().includes(v)) || "Atingir";
  const deadline = goal.deadline
    ? new Date(goal.deadline).toLocaleDateString("pt-BR")
    : "até o fim do ciclo";
  const kpi = goal.kpi || "indicador definido";
  const link = r === "Não" ? ` Vincular à Meta Global aprovada pela liderança.` : parentName ? ` Vínculo: ${parentName}.` : "";

  return `${verb.charAt(0).toUpperCase() + verb.slice(1)} ${goal.name.toLowerCase()} com ${kpi} de ${goal.startValue} para ${goal.targetValue} ${goal.unit}, no escopo ${goal.area}/${goal.team}, ${deadline}.${link}`;
}

export function auditGoalFallback(input: GoalAuditInput): GoalAuditResult {
  const { goal, globalGoals, ownerRole, ownerLevel } = input;
  const S = evaluateS(goal);
  const M = evaluateM(goal);
  const A = evaluateA(goal, ownerLevel);
  const { verdict: R, impact } = evaluateR(goal);
  const T = evaluateT(goal);
  const pct = scorePercent(S, M, A, R, T);
  const parent = globalGoals.find((g) => g.id === goal.parentGoalId);
  const parentName = parent?.name || "";

  const issues: string[] = [];
  if (S === "Não") issues.push("especificidade insuficiente");
  if (M === "Não") issues.push("falta mensuração clara");
  if (A === "Não") issues.push("plano de ações fraco ou meta pouco atingível");
  if (R === "Não") issues.push("sem nexo causal com metas globais");
  if (T === "Não") issues.push("prazo indefinido");

  return {
    linha_id: goal.id,
    goalId: goal.id,
    goalName: goal.name,
    area: goal.area,
    division: inferDivision(goal),
    department: goal.area || "Não informado",
    role: ownerRole || goal.ownerName,
    taskCount: goal.tasks?.length ?? 0,
    S,
    M,
    A,
    R,
    T,
    smartPercent: pct,
    metaGlobalVinculada: parentName || "Nenhuma",
    tipoImpacto: impact,
    diagnostico: issues.length
      ? `Meta com ${pct}% SMART. Gaps: ${issues.join(", ")}.`
      : `Meta aderente à metodologia SMART (${pct}%).`,
    sugestaoMelhoria: buildSuggestion(goal, S, M, A, R, T, parentName),
    grauCriticidade: criticity(pct),
    insightExecutivo:
      pct >= 80
        ? "Meta bem estruturada; priorizar execução e monitoramento."
        : pct >= 60
          ? "Meta com base sólida; refinamentos SMART aumentam previsibilidade."
          : "Meta em risco metodológico; revisão com gestor recomendada antes do ciclo.",
    analyzedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export function parseGeminiAuditJson(raw: string, input: GoalAuditInput): GoalAuditResult {
  const cleaned = raw.replace(/```json\n?|\n?```/g, "").trim();
  const parsed = JSON.parse(cleaned) as Record<string, string>;

  const pctStr = parsed["% SMART"] || parsed.smartPercent || "0%";
  const pct = Number.parseInt(pctStr.replace(/\D/g, ""), 10) || 0;

  const S = (parsed.S === "Sim" ? "Sim" : "Não") as SmartVerdict;
  const M = (parsed.M === "Sim" ? "Sim" : "Não") as SmartVerdict;
  const A = (parsed.A === "Sim" ? "Sim" : "Não") as SmartVerdict;
  const R = (parsed.R === "Sim" ? "Sim" : "Não") as SmartVerdict;
  const T = (parsed.T === "Sim" ? "Sim" : "Não") as SmartVerdict;

  return {
    linha_id: parsed.linha_id || input.goal.id,
    goalId: input.goal.id,
    goalName: input.goal.name,
    area: input.goal.area,
    division: inferDivision(input.goal),
    department: input.goal.area || "Não informado",
    role: input.ownerRole || input.goal.ownerName,
    taskCount: input.goal.tasks?.length ?? 0,
    S,
    M,
    A,
    R,
    T,
    smartPercent: pct || scorePercent(S, M, A, R, T),
    metaGlobalVinculada: parsed["Meta Global Vinculada"] || "Nenhuma",
    tipoImpacto: (parsed["Tipo de Impacto"] as ImpactType) || "Nenhum",
    diagnostico: parsed.Diagnóstico || parsed.Diagnostico || "",
    sugestaoMelhoria: parsed["Sugestão de Melhoria"] || parsed.SugestaoMelhoria || "",
    grauCriticidade: (parsed["Grau de Criticidade"] as CriticityLevel) || criticity(pct),
    insightExecutivo: parsed["Insight Executivo"] || parsed.InsightExecutivo || "",
    analyzedAt: new Date().toISOString(),
    source: "gemini",
  };
}
