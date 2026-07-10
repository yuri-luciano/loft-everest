import type { Goal, Feedback, Profile, SmartAnalysis } from "./types";
import { analyzeSmartGoalWithAI } from "./smart-ai";

/** Primary AI entry point for SMART analysis across the app. */
export async function generateSmartAnalysisWithAI(goal: Goal): Promise<SmartAnalysis> {
  return analyzeSmartGoalWithAI(goal);
}

export async function suggestImprovedGoalWithAI(goal: Goal): Promise<string> {
  const s = await analyzeSmartGoalWithAI(goal);
  return s.rewritten;
}

export async function generatePDIWithAI(goal: Goal, feedbacks: Feedback[]): Promise<string> {
  const smart = goal.smart ?? (await analyzeSmartGoalWithAI(goal));
  const themes: string[] = [];
  if ((smart.score ?? 100) < 70) themes.push("Planejamento e clareza de metas");
  if (feedbacks.some((f) => f.type === "melhoria")) themes.push("Trabalhar pontos de melhoria recebidos");
  if (goal.confidence === "baixa") themes.push("Gestão de risco e comunicação");
  if (smart.issues.some((i) => i.includes("Relevante"))) themes.push("Alinhar meta a objetivo estratégico global");
  if (!themes.length) themes.push("Aprofundar competências técnicas relacionadas à meta");
  return themes.join(" • ");
}

export async function generateExecutiveInsightsWithAI(goals: Goal[]): Promise<string[]> {
  const auditable = goals.filter((g) => g.type !== "organizacional");
  const withSmart = await Promise.all(
    auditable.map(async (g) => ({
      g,
      smart: g.smart ?? (await analyzeSmartGoalWithAI(g)),
    })),
  );
  const avg = Math.round(
    withSmart.reduce((s, x) => s + x.smart.score, 0) / (withSmart.length || 1),
  );
  return [
    `Score SMART médio (IA): ${avg}/100`,
    `${withSmart.filter((x) => x.smart.score < 60).length} meta(s) com aderência crítica (<60%)`,
    `${auditable.filter((g) => !g.parentGoalId).length} meta(s) sem vínculo estratégico`,
    `${withSmart.filter((x) => x.smart.verdicts?.R === "Não").length} meta(s) com relevância estratégica reprovada pela IA`,
  ];
}

export async function generateOneOnOneSummaryWithAI(
  user: Profile,
  goals: Goal[],
  feedbacks: Feedback[],
): Promise<string> {
  const auditable = goals.filter((g) => g.type !== "organizacional");
  const avg = auditable.length
    ? Math.round(auditable.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / auditable.length)
    : 0;
  return `Resumo 1:1 de ${user.fullName}: ${goals.length} meta(s) ativas, score SMART médio ${avg}% (IA), ${feedbacks.length} feedback(s) recentes.`;
}
