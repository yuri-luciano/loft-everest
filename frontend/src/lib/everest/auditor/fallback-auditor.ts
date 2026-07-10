import { GLOBAL_GOALS_SEED } from "../global-goals";
import { DEFAULT_AI_CONFIG } from "../ai-config/defaults";
import type { AiAuditorConfig } from "../ai-config/types";
import type { Goal } from "../types";
import type { CriticityLevel, GoalAuditInput, GoalAuditResult, ImpactType, SmartVerdict } from "./types";

function csvList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function regexList(value: string): RegExp[] {
  return csvList(value).map((p) => new RegExp(p, "i"));
}

function verdict(v: boolean): SmartVerdict {
  return v ? "Sim" : "Não";
}

function scorePercent(
  s: SmartVerdict,
  m: SmartVerdict,
  a: SmartVerdict,
  r: SmartVerdict,
  t: SmartVerdict,
  pointsPerCriterion: number,
): number {
  return [s, m, a, r, t].filter((x) => x === "Sim").length * pointsPerCriterion;
}

function criticity(pct: number, config: AiAuditorConfig): CriticityLevel {
  const sorted = [...config.criticityBands].sort((a, b) => b.minPercent - a.minPercent);
  const band = sorted.find((b) => pct >= b.minPercent);
  return band?.label ?? "Alta (≤40%)";
}

function executiveInsight(pct: number, config: AiAuditorConfig): string {
  const sorted = [...config.criticityBands].sort((a, b) => b.minPercent - a.minPercent);
  const band = sorted.find((b) => pct >= b.minPercent);
  return band?.executiveInsight ?? config.criticityBands.at(-1)?.executiveInsight ?? "";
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

function evaluateS(goal: Goal, config: AiAuditorConfig): SmartVerdict {
  const actionVerbs = csvList(config.fallback.actionVerbs);
  const vaguePatterns = regexList(config.fallback.vaguePatterns);
  const text = `${goal.name} ${goal.description}`.toLowerCase();
  const hasVerb = actionVerbs.some((v) => text.includes(v));
  const hasObject = goal.name.trim().length >= config.fallback.minNameLength;
  const hasScope = Boolean(goal.area || goal.team || goal.description.length > 20);
  const isVague = vaguePatterns.some((p) => p.test(text));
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

function evaluateA(goal: Goal, ownerLevel: string | undefined, config: AiAuditorConfig): SmartVerdict {
  const tasks = goal.tasks || [];
  const meaningfulTasks = tasks.filter((t) => t.title.trim().length > 3 && !/^Task \d+$/.test(t.title));
  const hasPlan = meaningfulTasks.length >= config.fallback.minMeaningfulTasks;
  const overAmbitious = goal.type === "individual" && goal.targetValue >= 100 && goal.unit === "%" && !goal.parentGoalId;
  const level = (ownerLevel || "").toLowerCase();
  const juniorOverreach = /junior|estagi/i.test(level) && goal.weight >= config.fallback.juniorOverreachWeight;
  return verdict(hasPlan && !overAmbitious && !juniorOverreach);
}

function matchesKeywords(text: string, keywords: string): boolean {
  const list = csvList(keywords);
  return list.some((k) => text.includes(k.toLowerCase()));
}

function evaluateR(goal: Goal, config: AiAuditorConfig): { verdict: SmartVerdict; impact: ImpactType } {
  if (!goal.parentGoalId) return { verdict: "Não", impact: "Nenhum" };
  const parent = GLOBAL_GOALS_SEED.find((g) => g.id === goal.parentGoalId);
  if (!parent) return { verdict: "Não", impact: "Nenhum" };

  const text = `${goal.name} ${goal.description} ${goal.kpi}`.toLowerCase();
  if (matchesKeywords(text, config.fallback.relevanceDirectKeywords)) {
    return { verdict: "Sim", impact: "Direta" };
  }
  if (matchesKeywords(text, config.fallback.relevanceEnablerKeywords)) {
    return { verdict: "Sim", impact: "Habilitadora" };
  }
  if (matchesKeywords(text, config.fallback.relevanceEfficiencyKeywords)) {
    return { verdict: "Sim", impact: "Eficiência" };
  }
  return { verdict: "Sim", impact: "Direta" };
}

function evaluateT(goal: Goal): SmartVerdict {
  return verdict(Boolean(goal.deadline?.trim()));
}

function buildSuggestion(
  goal: Goal,
  s: SmartVerdict,
  m: SmartVerdict,
  a: SmartVerdict,
  r: SmartVerdict,
  t: SmartVerdict,
  parentName: string,
  config: AiAuditorConfig,
): string {
  const pct = scorePercent(s, m, a, r, t, config.pointsPerCriterion);
  if (pct === 100) return config.perfectSuggestion;

  const actionVerbs = csvList(config.fallback.actionVerbs);
  const verb = actionVerbs.find((v) => goal.name.toLowerCase().includes(v)) || "Atingir";
  const deadline = goal.deadline
    ? new Date(goal.deadline).toLocaleDateString("pt-BR")
    : "até o fim do ciclo";
  const kpi = goal.kpi || "indicador definido";
  const link =
    r === "Não"
      ? " Vincular à Meta Global aprovada pela liderança."
      : parentName
        ? ` Vínculo: ${parentName}.`
        : "";

  return `${verb.charAt(0).toUpperCase() + verb.slice(1)} ${goal.name.toLowerCase()} com ${kpi} de ${goal.startValue} para ${goal.targetValue} ${goal.unit}, no escopo ${goal.area}/${goal.team}, ${deadline}.${link}`;
}

export function auditGoalFallback(
  input: GoalAuditInput,
  config: AiAuditorConfig = DEFAULT_AI_CONFIG,
): GoalAuditResult {
  const { goal, globalGoals, ownerRole, ownerLevel } = input;
  const S = evaluateS(goal, config);
  const M = evaluateM(goal);
  const A = evaluateA(goal, ownerLevel, config);
  const { verdict: R, impact } = evaluateR(goal, config);
  const T = evaluateT(goal);
  const pct = scorePercent(S, M, A, R, T, config.pointsPerCriterion);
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
    sugestaoMelhoria: buildSuggestion(goal, S, M, A, R, T, parentName, config),
    grauCriticidade: criticity(pct, config),
    insightExecutivo: executiveInsight(pct, config),
    analyzedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export function parseGeminiAuditJson(
  raw: string,
  input: GoalAuditInput,
  config: AiAuditorConfig = DEFAULT_AI_CONFIG,
): GoalAuditResult {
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
    smartPercent: pct || scorePercent(S, M, A, R, T, config.pointsPerCriterion),
    metaGlobalVinculada: parsed["Meta Global Vinculada"] || "Nenhuma",
    tipoImpacto: (parsed["Tipo de Impacto"] as ImpactType) || "Nenhum",
    diagnostico: parsed.Diagnóstico || parsed.Diagnostico || "",
    sugestaoMelhoria: parsed["Sugestão de Melhoria"] || parsed.SugestaoMelhoria || "",
    grauCriticidade: (parsed["Grau de Criticidade"] as CriticityLevel) || criticity(pct, config),
    insightExecutivo: parsed["Insight Executivo"] || parsed.InsightExecutivo || "",
    analyzedAt: new Date().toISOString(),
    source: "gemini",
  };
}
