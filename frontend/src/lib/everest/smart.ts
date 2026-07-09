import type { Goal, SmartAnalysis } from "./types";

const VAGUE_TERMS = [
  "melhorar", "aumentar um pouco", "otimizar", "algum", "vários",
  "diversos", "coisas", "algo", "geral", "genérico",
];

export function analyzeSmartGoal(goal: Goal): SmartAnalysis {
  const strengths: string[] = [];
  const issues: string[] = [];
  const suggestions: string[] = [];

  // S - Específica
  let S = 100;
  const descLen = (goal.description || "").trim().length;
  if (!goal.name || goal.name.length < 6) { S -= 25; issues.push("Nome muito curto para ser específico."); }
  if (descLen < 30) { S -= 25; issues.push("Descrição pouco detalhada."); }
  const vague = VAGUE_TERMS.some((t) =>
    (goal.description + " " + goal.name).toLowerCase().includes(t),
  );
  if (vague) { S -= 20; issues.push("Uso de termos vagos ('melhorar', 'otimizar')."); }
  if (S === 100) strengths.push("Meta claramente escrita e específica.");

  // M - Mensurável
  let M = 100;
  if (!goal.kpi) { M -= 30; issues.push("Falta indicador/KPI."); }
  if (goal.startValue == null || Number.isNaN(goal.startValue)) { M -= 20; issues.push("Falta valor inicial."); }
  if (!goal.targetValue) { M -= 30; issues.push("Falta valor alvo."); }
  if (!goal.unit) { M -= 20; issues.push("Falta unidade de medida."); }
  if (M === 100) strengths.push("Meta possui métrica clara.");

  // A - Atingível
  let A = 100;
  const spread = Math.abs((goal.targetValue || 0) - (goal.startValue || 0));
  const base = Math.max(1, Math.abs(goal.startValue || 1));
  if (spread / base > 5) { A -= 30; issues.push("Salto muito grande entre valor inicial e alvo."); }
  if (!goal.deadline) { A -= 30; issues.push("Sem prazo definido para avaliar viabilidade."); }
  if (goal.confidence === "baixa") { A -= 15; issues.push("Responsável relatou baixa confiança."); }
  if (A >= 90) strengths.push("Meta parece atingível dentro do contexto.");

  // R - Relevante
  let R = 100;
  if (!goal.category) { R -= 30; issues.push("Sem categoria estratégica."); }
  const hasParentGoal = Boolean(goal.parentGoalId);
  if (!hasParentGoal && goal.type !== "organizacional") {
    R -= 40;
    issues.push("Meta sem vínculo com meta organizacional/pai.");
    suggestions.push("Associe esta meta a uma meta estratégica pai.");
  }
  if (!goal.weight) { R -= 15; issues.push("Sem peso definido."); }
  if (R >= 90) strengths.push("Meta bem conectada à estratégia.");

  // T - Temporal
  let T = 100;
  if (!goal.deadline) { T -= 60; issues.push("Sem data limite."); }
  else {
    const dl = new Date(goal.deadline).getTime();
    if (dl < Date.now() && goal.status !== "concluida") {
      T -= 30; issues.push("Prazo vencido sem conclusão.");
    }
  }
  if (!goal.cycle) { T -= 20; issues.push("Sem ciclo definido."); }
  if (T >= 90) strengths.push("Prazo bem definido e coerente com o ciclo.");

  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const sc = { S: clamp(S), M: clamp(M), A: clamp(A), R: clamp(R), T: clamp(T) };
  const score = Math.round((sc.S + sc.M + sc.A + sc.R + sc.T) / 5);

  if (score < 100) {
    if (sc.S < 80) suggestions.push("Reescreva a meta com verbo claro + objeto + resultado esperado.");
    if (sc.M < 80) suggestions.push("Defina KPI, valores inicial/alvo e unidade de medida.");
    if (sc.A < 80) suggestions.push("Ajuste o alvo ou reveja o prazo para tornar a meta viável.");
    if (sc.T < 80) suggestions.push("Adicione ou revise o prazo final dentro do ciclo atual.");
  }

  const rewritten =
    score === 100
      ? goal.name
      : `Até ${goal.deadline ? new Date(goal.deadline).toLocaleDateString("pt-BR") : "o fim do ciclo"}, ${
          goal.name?.toLowerCase() || "atingir o resultado"
        } elevando ${goal.kpi || "o KPI principal"} de ${goal.startValue ?? "?"} para ${goal.targetValue ?? "?"} ${goal.unit || ""} (${goal.category || "estratégico"}).`;

  const classification: SmartAnalysis["classification"] =
    score >= 90 ? "excelente" : score >= 75 ? "boa" : score >= 50 ? "media" : "fraca";

  const diagnosis =
    score === 100
      ? "Parabéns! Esta meta atende integralmente aos critérios SMART."
      : `Meta ${classification.toUpperCase()}. Score SMART ${score}/100. ${issues.length} ponto(s) a melhorar.`;

  return {
    score,
    scores: sc,
    diagnosis,
    strengths,
    issues,
    suggestions: score === 100 ? [] : suggestions,
    rewritten,
    classification,
    hasParentGoal,
    analyzedAt: new Date().toISOString(),
  };
}

export function calculateProgress(g: Goal): number {
  if (g.goalKind === "projeto" && g.tasks && g.tasks.length > 0) {
    const done = g.tasks.filter((t) => t.status === "concluido").length;
    const active = g.tasks.filter((t) => t.status !== "cancelado").length;
    if (active === 0) return 0;
    return Math.round((done / active) * 100);
  }
  const start = g.startValue ?? 0;
  const end = g.targetValue ?? 0;
  const cur = g.currentValue ?? start;
  if (end === start) return g.status === "concluida" ? 100 : 0;
  const p = ((cur - start) / (end - start)) * 100;
  return Math.max(0, Math.min(100, Math.round(p)));
}

export function calculateRisk(g: Goal): "baixo" | "medio" | "alto" {
  const progress = calculateProgress(g);
  const deadline = g.deadline ? new Date(g.deadline).getTime() : 0;
  const daysLeft = deadline ? (deadline - Date.now()) / 86_400_000 : 999;
  if (g.status === "concluida") return "baixo";
  if (daysLeft < 0 || (daysLeft < 14 && progress < 50) || g.confidence === "baixa") return "alto";
  if (daysLeft < 30 && progress < 70) return "medio";
  return "baixo";
}

export function daysSinceUpdate(g: Goal): number {
  const t = g.lastProgressAt || g.updatedAt;
  return Math.floor((Date.now() - new Date(t).getTime()) / 86_400_000);
}