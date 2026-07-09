import type { Goal, Feedback, Profile, SmartAnalysis } from "./types";
import { analyzeSmartGoal } from "./smart";

/**
 * Placeholder AI functions. Rules-based today, will be replaced by Gemini API.
 * Structure keeps a single async surface so swapping to fetch() is trivial.
 *
 * TODO(gemini): replace bodies with fetch calls to Gemini API.
 * Read the key from import.meta.env.VITE_GEMINI_API_KEY (client) or a
 * server function once a backend is in place.
 */

export async function generateSmartAnalysisWithAI(goal: Goal): Promise<SmartAnalysis> {
  // TODO(gemini): POST goal to Gemini prompt for structured SMART analysis.
  return analyzeSmartGoal(goal);
}

export async function suggestImprovedGoalWithAI(goal: Goal): Promise<string> {
  // TODO(gemini): ask Gemini to rewrite the goal.
  const s = analyzeSmartGoal(goal);
  return s.rewritten;
}

export async function generatePDIWithAI(goal: Goal, feedbacks: Feedback[]): Promise<string> {
  // TODO(gemini): personalize PDI suggestion using goal + feedbacks history.
  const themes: string[] = [];
  if ((goal.smart?.score ?? 100) < 70) themes.push("Planejamento e clareza de metas");
  if (feedbacks.some((f) => f.type === "melhoria")) themes.push("Trabalhar pontos de melhoria recebidos");
  if (goal.confidence === "baixa") themes.push("Gestão de risco e comunicação");
  if (!themes.length) themes.push("Aprofundar competências técnicas relacionadas à meta");
  return themes.join(" • ");
}

export async function generateExecutiveInsightsWithAI(goals: Goal[]): Promise<string[]> {
  // TODO(gemini): pass aggregated stats to Gemini for narrative insights.
  const avg = Math.round(
    (goals.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / (goals.length || 1)) || 0,
  );
  return [
    `Score SMART médio da base: ${avg}/100`,
    `${goals.filter((g) => !g.parentGoalId).length} meta(s) sem vínculo estratégico`,
    `${goals.filter((g) => g.confidence === "baixa").length} meta(s) com baixa confiança`,
  ];
}

export async function generateOneOnOneSummaryWithAI(
  user: Profile,
  goals: Goal[],
  feedbacks: Feedback[],
): Promise<string> {
  // TODO(gemini): produce a 1:1 briefing narrative.
  return `Resumo 1:1 de ${user.fullName}: ${goals.length} meta(s) ativas, ${feedbacks.length} feedback(s) recentes.`;
}