import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { useGoals, useUpdates, useProfile } from "@/lib/everest/storage";
import { calculateProgress, calculateRisk, daysSinceUpdate } from "@/lib/everest/smart";
import { Target, TrendingUp, AlertTriangle, CheckCircle2, Clock, Sparkles, PlusCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { NewGoalDialog } from "@/components/everest/NewGoalDialog";

export const Route = createFileRoute("/app/")({
  component: Home,
});

function Home() {
  const profile = useProfile();
  const goals = useGoals();
  const updates = useUpdates();
  const mine = goals.filter((g) => g.ownerEmail === profile?.email);
  const total = mine.length;
  const approved = mine.filter((g) => g.status === "aprovada" || g.status === "em_andamento" || g.status === "concluida").length;
  const inProgress = mine.filter((g) => g.status === "em_andamento").length;
  const atRisk = mine.filter((g) => calculateRisk(g) === "alto").length;
  const avgProgress = total ? Math.round(mine.reduce((s, g) => s + calculateProgress(g), 0) / total) : 0;
  const avgSmart = total ? Math.round(mine.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / total) : 0;
  const stale = mine.filter((g) => daysSinceUpdate(g) > 15).length;
  const noParent = mine.filter((g) => !g.parentGoalId && g.type !== "organizacional").length;

  const alerts: { msg: string; goalId: string }[] = [];
  mine.forEach((g) => {
    if (calculateRisk(g) === "alto") alerts.push({ msg: `"${g.name}" está em risco alto.`, goalId: g.id });
    if (daysSinceUpdate(g) > 15) alerts.push({ msg: `"${g.name}" sem atualização há ${daysSinceUpdate(g)} dias.`, goalId: g.id });
    if ((g.smart?.score ?? 100) < 70) alerts.push({ msg: `"${g.name}" com score SMART baixo (${g.smart?.score}).`, goalId: g.id });
    if (!g.parentGoalId && g.type !== "organizacional") alerts.push({ msg: `"${g.name}" sem vínculo estratégico.`, goalId: g.id });
  });

  const priority = [...mine].sort((a, b) => (a.smart?.score ?? 100) - (b.smart?.score ?? 100)).slice(0, 4);
  const upcoming = [...mine]
    .filter((g) => g.deadline)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  return (
    <div>
      <PageHeader
        title={`Olá, ${profile?.fullName.split(" ")[0]}!`}
        subtitle="Bem-vindo(a) de volta à sua escalada Everest."
        actions={
          <NewGoalDialog>
            <Button className="rounded-full" style={{ background: "var(--gradient-warm)" }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Nova meta
            </Button>
          </NewGoalDialog>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total de metas" value={total} icon={<Target className="h-5 w-5" />} accent="primary" />
        <StatCard label="Aprovadas" value={approved} icon={<CheckCircle2 className="h-5 w-5" />} accent="primary" />
        <StatCard label="Em andamento" value={inProgress} icon={<TrendingUp className="h-5 w-5" />} accent="warm" />
        <StatCard label="Em risco" value={atRisk} icon={<AlertTriangle className="h-5 w-5" />} accent="danger" />
        <StatCard label="Progresso médio" value={`${avgProgress}%`} icon={<TrendingUp className="h-5 w-5" />} accent="primary" />
        <StatCard label="Score SMART médio" value={avgSmart} icon={<Sparkles className="h-5 w-5" />} accent="warm" />
        <StatCard label="Sem atualização" value={stale} icon={<Clock className="h-5 w-5" />} accent="muted" />
        <StatCard label="Sem vínculo" value={noParent} icon={<AlertTriangle className="h-5 w-5" />} accent="muted" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <PanelCard
          className="lg:col-span-2"
          accent="primary"
          title="Minhas metas prioritárias"
          action={<Link to="/app/goals" className="text-xs font-medium text-muted-foreground hover:text-foreground">Ver todas →</Link>}
        >
          {priority.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-3">
              {priority.map((g) => (
                <Link key={g.id} to="/app/goals/$id" params={{ id: g.id }} className="block rounded-xl border border-border/60 bg-secondary/40 p-4 transition hover:bg-secondary">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{g.name}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{g.category} · {g.type}</div>
                    </div>
                    <Badge variant="outline" className="shrink-0">{g.smart?.score ?? "?"} SMART</Badge>
                  </div>
                  <Progress value={calculateProgress(g)} className="mt-3 h-1.5" />
                </Link>
              ))}
            </div>
          )}
        </PanelCard>

        <PanelCard accent="danger" title="Alertas inteligentes">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tudo em ordem por aqui! 🎉</p>
          ) : (
            <ul className="space-y-3">
              {alerts.slice(0, 6).map((a, i) => (
                <li key={i} className="flex gap-2 rounded-lg bg-accent/5 p-3 text-sm">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-accent" />
                  <span className="min-w-0">{a.msg}</span>
                </li>
              ))}
            </ul>
          )}
        </PanelCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <PanelCard accent="warm" title="Próximas a vencer">
          {upcoming.length === 0 ? <EmptyState /> : (
            <ul className="space-y-2">
              {upcoming.map((g) => (
                <li key={g.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-lg p-2 hover:bg-secondary/50">
                  <Link to="/app/goals/$id" params={{ id: g.id }} className="min-w-0 truncate text-sm font-medium">{g.name}</Link>
                  <span className="shrink-0 text-xs text-muted-foreground">{new Date(g.deadline).toLocaleDateString("pt-BR")}</span>
                </li>
              ))}
            </ul>
          )}
        </PanelCard>
        <PanelCard accent="primary" title="Últimas atualizações">
          {updates.length === 0 ? <EmptyState /> : (
            <ul className="space-y-3">
              {updates.slice(0, 5).map((u) => {
                const g = goals.find((x) => x.id === u.goalId);
                return (
                  <li key={u.id} className="text-sm">
                    <div className="font-medium truncate">{g?.name || "Meta"}</div>
                    <div className="text-xs text-muted-foreground">{u.comment || "Sem comentário"} · {new Date(u.createdAt).toLocaleDateString("pt-BR")}</div>
                  </li>
                );
              })}
            </ul>
          )}
        </PanelCard>
      </div>
    </div>
  );
}

function PanelCard({
  title,
  action,
  accent = "primary",
  className = "",
  children,
}: {
  title: string;
  action?: ReactNode;
  accent?: "primary" | "warm" | "muted" | "danger";
  className?: string;
  children: ReactNode;
}) {
  const accents: Record<string, string> = {
    primary: "var(--gradient-primary)",
    warm: "var(--gradient-warm)",
    muted: "linear-gradient(135deg, #64748b, #94a3b8)",
    danger: "linear-gradient(135deg, #ef4444, #f97316)",
  };
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/40 bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/70 hover:shadow-[var(--shadow-glow)] ${className}`}
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-50"
        style={{ background: accents[accent] }}
      />
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-full group-hover:opacity-100" />

      <div className="relative mb-4 flex items-center justify-between gap-3">
        <h2 className="truncate text-lg font-bold tracking-tight">{title}</h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-border/60 p-6 text-center">
      <p className="text-sm text-muted-foreground">Nada por aqui ainda.</p>
      <NewGoalDialog>
        <button className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
          Criar primeira meta →
        </button>
      </NewGoalDialog>
    </div>
  );
}