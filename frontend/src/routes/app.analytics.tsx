import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { useGoals } from "@/lib/everest/storage";
import { calculateProgress, calculateRisk } from "@/lib/everest/smart";
import { BarChart3, Target, AlertTriangle, Sparkles } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid, LineChart, Line,
} from "recharts";

export const Route = createFileRoute("/app/analytics")({
  component: Analytics,
});

const COLORS = ["#1db191", "#c35328", "#fd7e49", "#5cbdb9", "#e5fae8"];

function Analytics() {
  const goals = useGoals();

  const total = goals.length;
  const avgProgress = total ? Math.round(goals.reduce((s, g) => s + calculateProgress(g), 0) / total) : 0;
  const avgSmart = total ? Math.round(goals.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / total) : 0;
  const atRisk = goals.filter((g) => calculateRisk(g) === "alto").length;
  const noParent = goals.filter((g) => !g.parentGoalId && g.type !== "organizacional").length;

  const byStatus = Object.entries(
    goals.reduce<Record<string, number>>((a, g) => ((a[g.status] = (a[g.status] || 0) + 1), a), {}),
  ).map(([name, value]) => ({ name, value }));

  const byArea = Object.entries(
    goals.reduce<Record<string, number>>((a, g) => ((a[g.area || "—"] = (a[g.area || "—"] || 0) + calculateProgress(g)), a), {}),
  ).map(([name, value]) => ({ name, value: Math.round(value / goals.filter((g) => (g.area || "—") === name).length) }));

  const byType = Object.entries(
    goals.reduce<Record<string, number>>((a, g) => ((a[g.type] = (a[g.type] || 0) + 1), a), {}),
  ).map(([name, value]) => ({ name, value }));

  const smartDist = [
    { name: "Fraca", value: goals.filter((g) => (g.smart?.score ?? 0) < 50).length },
    { name: "Média", value: goals.filter((g) => { const s = g.smart?.score ?? 0; return s >= 50 && s < 75; }).length },
    { name: "Boa", value: goals.filter((g) => { const s = g.smart?.score ?? 0; return s >= 75 && s < 90; }).length },
    { name: "Excelente", value: goals.filter((g) => (g.smart?.score ?? 0) >= 90).length },
  ];

  return (
    <div>
      <PageHeader title="Dashboard analítico" subtitle="Visão consolidada de metas, progresso e risco." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total de metas" value={total} icon={<Target className="h-5 w-5" />} />
        <StatCard label="Progresso médio" value={`${avgProgress}%`} accent="warm" icon={<BarChart3 className="h-5 w-5" />} />
        <StatCard label="Score SMART médio" value={avgSmart} accent="primary" icon={<Sparkles className="h-5 w-5" />} />
        <StatCard label="Em risco" value={atRisk} accent="danger" icon={<AlertTriangle className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Metas por status">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} /><Tooltip />
              <Bar dataKey="value" fill="#1db191" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Distribuição de score SMART">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={smartDist} dataKey="value" nameKey="name" outerRadius={90} label>
                {smartDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Progresso médio por área">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byArea}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} /><Tooltip />
              <Bar dataKey="value" fill="#c35328" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Metas por tipo">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byType} dataKey="value" nameKey="name" outerRadius={90} label>
                {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-6 rounded-2xl border border-border/60 bg-card p-6 shadow-[var(--shadow-soft)]">
        <h3 className="mb-3 font-bold">Ranking — menores scores SMART</h3>
        <ol className="space-y-2">
          {[...goals].sort((a, b) => (a.smart?.score ?? 100) - (b.smart?.score ?? 100)).slice(0, 10).map((g, i) => (
            <li key={g.id} className="grid grid-cols-[auto_1fr_auto] gap-3 rounded-lg bg-secondary/40 p-2 text-sm">
              <span className="font-bold text-muted-foreground">{i + 1}.</span>
              <span className="truncate">{g.name}</span>
              <span className="font-semibold">{g.smart?.score ?? "—"}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-4 text-xs text-muted-foreground">Sem vínculo estratégico: {noParent} · Evolução de atualizações: <LineTiny /></div>
    </div>
  );
}

function LineTiny() {
  const data = Array.from({ length: 8 }).map((_, i) => ({ x: i, y: Math.round(Math.random() * 10) }));
  return (
    <span className="inline-block h-6 w-24 align-middle">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}><Line type="monotone" dataKey="y" stroke="#1db191" dot={false} strokeWidth={2} /></LineChart>
      </ResponsiveContainer>
    </span>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/70 hover:shadow-[var(--shadow-glow)]">
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-50"
        style={{ background: "var(--gradient-primary)" }}
      />
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-full group-hover:opacity-100" />
      <div className="relative">
        <h3 className="mb-3 text-lg font-bold tracking-tight">{title}</h3>
        {children}
      </div>
    </div>
  );
}