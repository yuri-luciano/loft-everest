import { useMemo, type ReactNode } from "react";
import { StatCard } from "@/components/everest/PageHeader";
import { Progress } from "@/components/ui/progress";
import { AdminGoalsTable } from "@/components/everest/AdminGoalsTable";
import type { DashboardMetrics } from "@/lib/everest/auditor/types";
import type { Goal } from "@/lib/everest/types";
import { calculateProgress } from "@/lib/everest/smart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";
import {
  Target,
  Sparkles,
  AlertTriangle,
  Link2,
  TrendingUp,
  Shield,
  BarChart3,
  Clock,
  CheckCircle2,
} from "lucide-react";

const ORANGE = "#c35328";
const ORANGE_LIGHT = "#fd7e49";
const GREEN = "#1db191";
const TEAL = "#5cbdb9";
const AMBER = "#f59e0b";
const COLORS = [ORANGE, GREEN, ORANGE_LIGHT, TEAL, AMBER, "#64748b"];

const STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  enviada: "Aguardando",
  aprovada: "Aprovada",
  em_andamento: "Em andamento",
  em_risco: "Em risco",
  concluida: "Concluída",
  reprovada: "Reprovada",
  devolvida: "Devolvida",
};

const TYPE_LABELS: Record<string, string> = {
  individual: "Individual",
  coletiva: "Coletiva",
  organizacional: "Global",
};

export function AuditorDashboard({
  metrics,
  goals,
}: {
  metrics: DashboardMetrics;
  goals: Goal[];
}) {
  const operational = useMemo(() => {
    // Global (organizational) goals are excluded from SMART scoring and analysis.
    const nonOrg = goals.filter((g) => g.type !== "organizacional");
    const total = goals.length;
    const avgProgress = total
      ? Math.round(goals.reduce((s, g) => s + calculateProgress(g), 0) / total)
      : 0;
    const avgSmart = nonOrg.length
      ? Math.round(nonOrg.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / nonOrg.length)
      : 0;
    const noParent = nonOrg.filter((g) => !g.parentGoalId).length;
    const pendingApproval = goals.filter((g) => g.status === "enviada").length;
    const concluded = goals.filter((g) => g.status === "concluida").length;

    const byStatus = Object.entries(
      goals.reduce<Record<string, number>>((a, g) => {
        a[g.status] = (a[g.status] || 0) + 1;
        return a;
      }, {}),
    ).map(([name, value]) => ({
      name: STATUS_LABELS[name] ?? name,
      value,
    }));

    const byArea = Object.entries(
      goals.reduce<Record<string, { sum: number; n: number }>>((a, g) => {
        const key = g.area || "—";
        if (!a[key]) a[key] = { sum: 0, n: 0 };
        a[key].sum += calculateProgress(g);
        a[key].n += 1;
        return a;
      }, {}),
    )
      .map(([name, { sum, n }]) => ({ name, value: Math.round(sum / n) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    const byType = Object.entries(
      goals.reduce<Record<string, number>>((a, g) => {
        a[g.type] = (a[g.type] || 0) + 1;
        return a;
      }, {}),
    ).map(([name, value]) => ({
      name: TYPE_LABELS[name] ?? name,
      value,
    }));

    const smartDist = [
      { name: "Fraca (<50)", value: nonOrg.filter((g) => (g.smart?.score ?? 0) < 50).length },
      {
        name: "Média (50–74)",
        value: nonOrg.filter((g) => {
          const s = g.smart?.score ?? 0;
          return s >= 50 && s < 75;
        }).length,
      },
      {
        name: "Boa (75–89)",
        value: nonOrg.filter((g) => {
          const s = g.smart?.score ?? 0;
          return s >= 75 && s < 90;
        }).length,
      },
      { name: "Excelente (≥90)", value: nonOrg.filter((g) => (g.smart?.score ?? 0) >= 90).length },
    ];

    const worstSmart = [...nonOrg]
      .sort((a, b) => (a.smart?.score ?? 100) - (b.smart?.score ?? 100))
      .slice(0, 8);

    return {
      total,
      avgProgress,
      avgSmart,
      noParent,
      pendingApproval,
      concluded,
      byStatus,
      byArea,
      byType,
      smartDist,
      worstSmart,
    };
  }, [goals]);

  return (
    <div className="space-y-8">
      <section>
        <SectionTitle>Visão geral · Auditoria SMART</SectionTitle>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Metas auditadas" value={metrics.totalAudited} icon={<Target className="h-5 w-5" />} accent="warm" />
          <StatCard label="% Aderência média" value={`${metrics.avgAdherence}%`} icon={<Sparkles className="h-5 w-5" />} accent="warm" />
          <StatCard label="100% SMART" value={metrics.count100} accent="warm" />
          <StatCard label="Abaixo de 60%" value={metrics.countBelow60} accent="danger" icon={<AlertTriangle className="h-5 w-5" />} />
        </div>
      </section>

      <section>
        <SectionTitle>Indicadores operacionais</SectionTitle>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <StatCard label="Total de metas" value={operational.total} icon={<Target className="h-5 w-5" />} />
          <StatCard label="Progresso médio" value={`${operational.avgProgress}%`} accent="warm" icon={<BarChart3 className="h-5 w-5" />} />
          <StatCard label="Score SMART médio" value={operational.avgSmart} accent="primary" icon={<Sparkles className="h-5 w-5" />} />
          <StatCard label="Aguardando aprovação" value={operational.pendingApproval} accent="warm" icon={<Clock className="h-5 w-5" />} />
          <StatCard label="Concluídas" value={operational.concluded} accent="primary" icon={<CheckCircle2 className="h-5 w-5" />} />
        </div>
      </section>

      <section>
        <SectionTitle>Operacional · Auditoria</SectionTitle>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            label="Gargalo crítico"
            value={metrics.criticalBottleneck.criterion}
            hint={`${metrics.criticalBottleneck.label} · ${metrics.criticalBottleneck.pct}%`}
            accent="danger"
          />
          <StatCard label="Depto líder SMART" value={metrics.leaderDept} icon={<TrendingUp className="h-5 w-5" />} accent="warm" />
          <StatCard label="Depto em risco" value={metrics.riskDept} accent="danger" />
          <StatCard label="Metas órfãs" value={metrics.orphanGoals || operational.noParent} icon={<Link2 className="h-5 w-5" />} accent="danger" />
        </div>
      </section>

      <section>
        <SectionTitle>Aderência por critério SMART</SectionTitle>
        <div className="grid gap-3 md:grid-cols-5">
          {metrics.criterionAdherence.map((c) => (
            <div
              key={c.key}
              className="group relative overflow-hidden rounded-2xl border border-white/28 bg-gradient-to-br from-white/80 via-white/75 to-orange-50/40 p-4 shadow-[var(--shadow-soft)] backdrop-blur"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-30 blur-2xl"
                style={{ background: "var(--gradient-warm)" }}
              />
              <div className="relative text-3xl font-black text-accent">{c.key}</div>
              <div className="relative text-xs font-semibold text-muted-foreground">{c.label}</div>
              <div className="relative mt-2 text-2xl font-bold">{c.pct}%</div>
              <Progress value={c.pct} className="relative mt-2 h-2 [&>div]:bg-accent" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Alinhamento e distribuição</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartCard title="Distribuição % SMART" subtitle="Quantidade de metas por faixa de score" gradient="warm">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={metrics.scoreDistribution} margin={{ top: 18, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="bucket" fontSize={10} tick={{ fill: "#64748b" }} />
                <YAxis fontSize={11} tick={{ fill: "#64748b" }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" name="Metas" fill={ORANGE} radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="count" position="top" fontSize={11} fill="#334155" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Pauta metodológica SMART" subtitle="% de aderência por letra" gradient="warm">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={metrics.radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="criterion" fontSize={11} tick={{ fill: "#475569" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} fontSize={10} tick={{ fill: "#94a3b8" }} />
                <Radar name="Aderência %" dataKey="value" stroke={ORANGE} fill={ORANGE} fillOpacity={0.35} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Grau de criticidade" subtitle="Distribuição das metas auditadas" gradient="warm">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={metrics.criticityPie}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={85}
                  label={pieLabel}
                  labelLine={{ stroke: "#94a3b8" }}
                >
                  {metrics.criticityPie.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      <section>
        <SectionTitle>Visão consolidada de metas</SectionTitle>
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Metas por status" subtitle="Volume em cada etapa do fluxo" gradient="primary">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={operational.byStatus} margin={{ top: 18, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" fontSize={10} tick={{ fill: "#64748b" }} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis fontSize={11} tick={{ fill: "#64748b" }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="value" name="Quantidade" fill={GREEN} radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" fontSize={11} fill="#334155" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Distribuição de score SMART" subtitle="Qualidade metodológica das metas" gradient="primary">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={operational.smartDist}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={95}
                  label={pieLabel}
                  labelLine={{ stroke: "#94a3b8" }}
                >
                  {operational.smartDist.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Progresso médio por área" subtitle="Desempenho consolidado por área" gradient="warm">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={operational.byArea} margin={{ top: 18, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" fontSize={10} tick={{ fill: "#64748b" }} />
                <YAxis fontSize={11} tick={{ fill: "#64748b" }} domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "Progresso"]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="value" name="Progresso %" fill={ORANGE} radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="value" position="top" fontSize={11} fill="#334155" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Metas por tipo" subtitle="Individual, coletiva e global" gradient="primary">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={operational.byType}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={95}
                  label={pieLabel}
                  labelLine={{ stroke: "#94a3b8" }}
                >
                  {operational.byType.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      <section>
        <ChartCard title="Ranking — menores scores SMART" subtitle="Priorize ajustes metodológicos nestas metas (globais excluídas)" gradient="warm">
          {operational.worstSmart.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma meta com análise SMART ainda.</p>
          ) : (
            <ol className="space-y-2">
              {operational.worstSmart.map((g, i) => (
                <li
                  key={g.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border/40 bg-white/72 p-3 text-sm shadow-sm"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                    {i + 1}
                  </span>
                  <span className="min-w-0 truncate font-medium">{g.name}</span>
                  <span className="shrink-0 rounded-full border border-accent/30 bg-accent/5 px-2.5 py-0.5 text-xs font-bold text-accent">
                    SMART {g.smart?.score ?? "—"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </ChartCard>
      </section>

      <section>
        <SectionTitle>Tabela de metas</SectionTitle>
        <AdminGoalsTable />
      </section>
    </div>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 12px 30px -12px rgba(15,23,42,0.25)",
  fontSize: 12,
};

function pieLabel({ name, percent }: { name?: string; percent?: number }) {
  if (!name || percent == null || percent === 0) return null;
  return `${name} ${(percent * 100).toFixed(0)}%`;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">
      {children}
    </h3>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
  gradient = "primary",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  gradient?: "primary" | "warm";
}) {
  const bg = gradient === "warm" ? "var(--gradient-warm)" : "var(--gradient-primary)";
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/35 bg-white/80 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90"
        style={{ background: bg }}
      />
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-25 blur-3xl transition group-hover:opacity-45"
        style={{ background: bg }}
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-12 h-36 w-36 rounded-full opacity-15 blur-3xl"
        style={{ background: bg }}
      />
      <div className="relative mb-4 flex items-start gap-2">
        <div
          className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white shadow-md"
          style={{ background: bg }}
        >
          <Shield className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h4 className="text-sm font-bold tracking-tight">{title}</h4>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
