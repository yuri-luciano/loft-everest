import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { Progress } from "@/components/ui/progress";
import type { DashboardMetrics } from "@/lib/everest/auditor/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, CartesianGrid,
} from "recharts";
import { Target, Sparkles, AlertTriangle, Link2, TrendingUp, Shield } from "lucide-react";

const ORANGE = "#c35328";
const ORANGE_LIGHT = "#fd7e49";
const COLORS = [ORANGE, ORANGE_LIGHT, "#f59e0b", "#94a3b8", "#64748b"];

export function AuditorDashboard({ metrics }: { metrics: DashboardMetrics }) {
  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">Visão geral</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Metas auditadas" value={metrics.totalAudited} icon={<Target className="h-5 w-5" />} accent="warm" />
          <StatCard label="% Aderência média" value={`${metrics.avgAdherence}%`} icon={<Sparkles className="h-5 w-5" />} accent="warm" />
          <StatCard label="100% SMART" value={metrics.count100} accent="warm" />
          <StatCard label="Abaixo de 60%" value={metrics.countBelow60} accent="danger" icon={<AlertTriangle className="h-5 w-5" />} />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">Operacional</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            label="Gargalo crítico"
            value={metrics.criticalBottleneck.criterion}
            hint={`${metrics.criticalBottleneck.label} · ${metrics.criticalBottleneck.pct}%`}
            accent="danger"
          />
          <StatCard label="Depto líder" value={metrics.leaderDept} icon={<TrendingUp className="h-5 w-5" />} accent="warm" />
          <StatCard label="Depto em risco" value={metrics.riskDept} accent="danger" />
          <StatCard label="Metas órfãs" value={metrics.orphanGoals} icon={<Link2 className="h-5 w-5" />} accent="danger" />
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Aderência por critério SMART
        </h3>
        <div className="grid gap-3 md:grid-cols-5">
          {metrics.criterionAdherence.map((c) => (
            <div
              key={c.key}
              className="rounded-2xl border border-white/60 bg-white/90 p-4 shadow-[var(--shadow-soft)] backdrop-blur"
            >
              <div className="text-3xl font-black text-accent">{c.key}</div>
              <div className="text-xs font-semibold text-muted-foreground">{c.label}</div>
              <div className="mt-2 text-2xl font-bold">{c.pct}%</div>
              <Progress value={c.pct} className="mt-2 h-2 [&>div]:bg-accent" />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-muted-foreground">Alinhamento</h3>
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartCard title="Distribuição % SMART">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={metrics.scoreDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="bucket" fontSize={10} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" fill={ORANGE} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Pauta metodológica SMART">
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={metrics.radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="criterion" fontSize={11} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} fontSize={10} />
                <Radar dataKey="value" stroke={ORANGE} fill={ORANGE} fillOpacity={0.35} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Grau de criticidade">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={metrics.criticityPie} dataKey="value" nameKey="name" outerRadius={80} label>
                  {metrics.criticityPie.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/60 bg-white/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur">
      <div className="mb-3 flex items-center gap-2">
        <Shield className="h-4 w-4 text-accent" />
        <h4 className="text-sm font-bold">{title}</h4>
      </div>
      {children}
    </div>
  );
}
