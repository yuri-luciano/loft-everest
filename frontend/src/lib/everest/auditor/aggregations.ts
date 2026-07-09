import type {
  DashboardMetrics,
  DepartmentSummary,
  DivisionSummary,
  GoalAuditResult,
} from "./types";

const CRITERIA = [
  { key: "S" as const, label: "Específico" },
  { key: "M" as const, label: "Mensurável" },
  { key: "A" as const, label: "Atingível" },
  { key: "R" as const, label: "Relevante" },
  { key: "T" as const, label: "Temporal" },
];

function criterionPct(results: GoalAuditResult[], key: "S" | "M" | "A" | "R" | "T"): number {
  if (!results.length) return 0;
  const yes = results.filter((r) => r[key] === "Sim").length;
  return Math.round((yes / results.length) * 100);
}

function summarizeGroup(results: GoalAuditResult[], groupKey: "division" | "department", label: string) {
  const total = results.length;
  const avgSmart = total ? Math.round(results.reduce((s, r) => s + r.smartPercent, 0) / total) : 0;
  const pct100 = total ? Math.round((results.filter((r) => r.smartPercent === 100).length / total) * 100) : 0;
  const pctNoGlobal = total
    ? Math.round((results.filter((r) => r.metaGlobalVinculada === "Nenhuma" || r.R === "Não").length / total) * 100)
    : 0;

  const base = {
    division: groupKey === "division" ? label : results[0]?.division || label,
    total,
    avgSmart,
    pct100,
    pctNoGlobal,
    S: { count: results.filter((r) => r.S === "Sim").length, pct: criterionPct(results, "S") },
    M: { count: results.filter((r) => r.M === "Sim").length, pct: criterionPct(results, "M") },
    A: { count: results.filter((r) => r.A === "Sim").length, pct: criterionPct(results, "A") },
    R: { count: results.filter((r) => r.R === "Sim").length, pct: criterionPct(results, "R") },
    T: { count: results.filter((r) => r.T === "Sim").length, pct: criterionPct(results, "T") },
  };

  if (groupKey === "department") {
    return { ...base, department: label } as DepartmentSummary;
  }
  return base as DivisionSummary;
}

export function aggregateByDivision(results: GoalAuditResult[]): DivisionSummary[] {
  const groups = new Map<string, GoalAuditResult[]>();
  for (const r of results) {
    const key = r.division || "Não informado";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return Array.from(groups.entries())
    .map(([division, items]) => summarizeGroup(items, "division", division))
    .sort((a, b) => b.total - a.total);
}

export function aggregateByDepartment(results: GoalAuditResult[]): DepartmentSummary[] {
  const groups = new Map<string, GoalAuditResult[]>();
  for (const r of results) {
    const key = r.department || "Não informado";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return Array.from(groups.entries())
    .map(([department, items]) => summarizeGroup(items, "department", department))
    .sort((a, b) => b.total - a.total);
}

export function buildDashboardMetrics(results: GoalAuditResult[]): DashboardMetrics {
  const totalAudited = results.length;
  const avgAdherence = totalAudited
    ? Math.round(results.reduce((s, r) => s + r.smartPercent, 0) / totalAudited)
    : 0;
  const count100 = results.filter((r) => r.smartPercent === 100).length;
  const countBelow60 = results.filter((r) => r.smartPercent < 60).length;
  const orphanGoals = results.filter((r) => r.R === "Não" || r.metaGlobalVinculada === "Nenhuma").length;

  const criterionAdherence = CRITERIA.map((c) => ({
    key: c.key,
    label: c.label,
    pct: criterionPct(results, c.key),
  }));

  const bottleneck = [...criterionAdherence].sort((a, b) => a.pct - b.pct)[0] ?? {
    key: "S" as const,
    label: "Específico",
    pct: 0,
  };

  const deptScores = aggregateByDepartment(results);
  const leaderDept = deptScores.sort((a, b) => b.avgSmart - a.avgSmart)[0]?.department || "—";
  const riskDept = deptScores.sort((a, b) => a.avgSmart - b.avgSmart)[0]?.department || "—";

  const buckets = ["0-20", "21-40", "41-60", "61-80", "81-100"];
  const scoreDistribution = buckets.map((bucket) => {
    const [min, max] = bucket.split("-").map(Number);
    return {
      bucket: `${bucket}%`,
      count: results.filter((r) => r.smartPercent >= min && r.smartPercent <= max).length,
    };
  });

  const criticityPie = [
    { name: "Baixa", value: results.filter((r) => r.grauCriticidade.startsWith("Baixa")).length },
    { name: "Média", value: results.filter((r) => r.grauCriticidade.startsWith("Média")).length },
    { name: "Alta", value: results.filter((r) => r.grauCriticidade.startsWith("Alta")).length },
  ];

  return {
    totalAudited,
    avgAdherence,
    count100,
    countBelow60,
    criticalBottleneck: { criterion: bottleneck.key, label: bottleneck.label, pct: bottleneck.pct },
    leaderDept,
    riskDept,
    orphanGoals,
    criterionAdherence,
    scoreDistribution,
    radarData: criterionAdherence.map((c) => ({ criterion: c.key, value: c.pct })),
    criticityPie,
  };
}
