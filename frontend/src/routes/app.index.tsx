import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { useGoals, useGoalChanges, useProfile } from "@/lib/everest/storage";
import { calculateProgress, calculateRisk, daysSinceUpdate } from "@/lib/everest/smart";
import { Target, TrendingUp, AlertTriangle, CheckCircle2, Clock, Sparkles, PlusCircle, History, Lightbulb, MousePointerClick } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NewGoalDialog } from "@/components/everest/NewGoalDialog";
import { GoalSmartTable } from "@/components/everest/GoalSmartTable";
import { SmartMethodologyCard } from "@/components/everest/SmartMethodologyCard";
import { getSmartGaps, SmartGapsPanel, type SmartGap } from "@/components/everest/SmartGapsPanel";
import { cn } from "@/lib/utils";
import type { Goal } from "@/lib/everest/types";

export const Route = createFileRoute("/app/")({
  component: Home,
});

function formatChangeDate(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type InsightItem = {
  kind: "alert" | "suggestion";
  msg: string;
  goalId: string;
  goalName: string;
  gaps?: SmartGap[];
};

const HOME_PANEL_COLLAPSED = "everest-panel-scroll h-[min(28rem,58vh)] overflow-y-auto pr-1";

function Home() {
  const profile = useProfile();
  const goals = useGoals();
  const goalChanges = useGoalChanges();
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [openPriorityId, setOpenPriorityId] = useState<string | null>(null);

  const mine = goals.filter((g) => g.ownerEmail === profile?.email);
  const total = mine.length;
  const approved = mine.filter((g) => g.status === "aprovada" || g.status === "em_andamento" || g.status === "concluida").length;
  const inProgress = mine.filter((g) => g.status === "em_andamento").length;
  const atRisk = mine.filter((g) => calculateRisk(g) === "alto").length;
  const avgProgress = total ? Math.round(mine.reduce((s, g) => s + calculateProgress(g), 0) / total) : 0;
  const avgSmart = total ? Math.round(mine.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / total) : 0;
  const stale = mine.filter((g) => daysSinceUpdate(g) > 15).length;
  const noParent = mine.filter((g) => !g.parentGoalId && g.type !== "organizacional").length;

  const insights = useMemo(() => {
    const items: InsightItem[] = [];

    mine.forEach((g) => {
      if (calculateRisk(g) === "alto") {
        items.push({ kind: "alert", msg: "Esta meta está em risco alto.", goalId: g.id, goalName: g.name });
      }
      if (daysSinceUpdate(g) > 15) {
        items.push({
          kind: "alert",
          msg: `Sem atualização há ${daysSinceUpdate(g)} dias.`,
          goalId: g.id,
          goalName: g.name,
        });
      }
      if ((g.smart?.score ?? 100) < 70) {
        items.push({
          kind: "alert",
          msg: `Score SMART baixo (${g.smart?.score}).`,
          goalId: g.id,
          goalName: g.name,
        });
      }
      if (!g.parentGoalId && g.type !== "organizacional") {
        items.push({
          kind: "alert",
          msg: "Sem vínculo estratégico com uma meta global.",
          goalId: g.id,
          goalName: g.name,
        });
      }

      const smart = g.smart;
      if (!smart || (smart.score ?? 100) >= 100) return;

      const gaps = getSmartGaps(g);
      if (!gaps.length) return;

      items.push({
        kind: "suggestion",
        msg: "",
        goalId: g.id,
        goalName: g.name,
        gaps,
      });
    });

    return items;
  }, [mine]);

  const priority = useMemo(
    () => [...mine].sort((a, b) => (a.smart?.score ?? 100) - (b.smart?.score ?? 100)),
    [mine],
  );

  const upcoming = [...mine]
    .filter((g) => g.deadline)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const myChanges = goalChanges
    .filter((c) => c.ownerEmail === profile?.email)
    .slice(0, 8);

  const openGoalFromInsight = (goalId: string) => {
    setOpenPriorityId(goalId);
    requestAnimationFrame(() => {
      const card = document.getElementById(`goal-card-${goalId}`);
      card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const priorityExpanded = Boolean(openPriorityId);

  return (
    <div>
      <NewGoalDialog
        existing={editingGoal ?? undefined}
        open={!!editingGoal}
        onOpenChange={(open) => { if (!open) setEditingGoal(null); }}
      />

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

      <div className="mb-8">
        <SmartMethodologyCard />
      </div>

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

      <div
        className={cn(
          "mt-8 grid gap-6 lg:grid-cols-3",
          priorityExpanded ? "lg:items-stretch" : "lg:items-start",
        )}
      >
        <PanelCard
          className={cn(
            "lg:col-span-2",
            priorityExpanded && "everest-priority-panel-open bg-transparent",
            priorityExpanded && "flex h-full flex-col",
          )}
          accent="primary"
          title="Minhas metas prioritárias"
          action={<Link to="/app/goals" className="text-xs font-medium text-muted-foreground hover:text-foreground">Ver todas →</Link>}
          contentClassName={priorityExpanded ? "min-h-0 overflow-visible" : undefined}
        >
          {priority.length === 0 ? (
            <EmptyState />
          ) : (
            <GoalSmartTable
              goals={priority}
              compact
              glassWhenExpanded
              currentUserEmail={profile?.email}
              onEdit={setEditingGoal}
              openGoalId={openPriorityId}
              onOpenGoalIdChange={setOpenPriorityId}
              emptyMessage="Nenhuma meta prioritária."
            />
          )}
        </PanelCard>

        <PanelCard
          className={cn(priorityExpanded && "flex h-full flex-col")}
          accent="warm"
          title="Sugestões inteligentes"
          contentClassName={
            priorityExpanded
              ? "everest-panel-scroll min-h-0 flex-1 overflow-y-auto pr-1"
              : HOME_PANEL_COLLAPSED
          }
        >
          {insights.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tudo em ordem por aqui! 🎉</p>
          ) : (
            <ul className="space-y-3">
              {insights.map((item, i) => (
                <li key={`${item.kind}-${item.goalId}-${i}`}>
                  <button
                    type="button"
                    onClick={() => openGoalFromInsight(item.goalId)}
                    className="goal-clickable group relative w-full overflow-hidden rounded-xl border border-white/35 bg-white/80 text-left shadow-[0_8px_22px_-14px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(107,30,46,0.35)]"
                  >
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                      style={{ background: "linear-gradient(to bottom, #A84A5A, #6B1E2E)" }}
                    />
                    <div className="border-b border-[#6B1E2E]/15 bg-gradient-to-r from-[#f8f0f2] to-[#faf5f6] px-3.5 py-2.5 pl-4">
                      <div className="flex items-start gap-2">
                        {item.kind === "alert" ? (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B1E2E]" />
                        ) : (
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B1E2E]" />
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">
                            {item.kind === "alert" ? "Alerta" : "Sugestão"}
                          </span>
                          <div className="mt-0.5 text-sm font-bold leading-snug break-words text-foreground">
                            {item.goalName}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2.5 px-3.5 py-3 pl-4 text-sm font-normal leading-relaxed text-muted-foreground">
                      {item.kind === "suggestion" && item.gaps && item.gaps.length > 0 ? (
                        <SmartGapsPanel gaps={item.gaps} />
                      ) : (
                        <p className="font-normal">{item.msg}</p>
                      )}
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B1E2E]">
                        <MousePointerClick className="h-3.5 w-3.5 shrink-0" />
                        Clique para abrir a meta na seção ao lado
                      </div>
                    </div>
                  </button>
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
          {myChanges.length === 0 ? <EmptyState /> : (
            <ul className="space-y-3">
              {myChanges.map((c) => (
                <li key={c.id} className="rounded-lg border border-border/50 bg-secondary/30 p-3 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 font-semibold truncate">{c.goalName}</div>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {c.action === "created" ? "Criação" : c.action === "deleted" ? "Exclusão" : "Edição"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{c.summary}</p>
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <History className="h-3 w-3" />
                    {formatChangeDate(c.createdAt)}
                  </div>
                </li>
              ))}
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
  contentClassName = "",
  children,
}: {
  title: string;
  action?: ReactNode;
  accent?: "primary" | "warm" | "muted" | "danger";
  className?: string;
  contentClassName?: string;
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
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-white/28 bg-white/72 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:border-white/35 hover:shadow-[var(--shadow-glow)]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-50"
        style={{ background: accents[accent] }}
      />
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-full group-hover:opacity-100" />

      <div className="relative mb-4 flex shrink-0 items-center justify-between gap-3">
        <h2 className="truncate text-lg font-bold tracking-tight">{title}</h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={`relative min-h-0 transition-[height] duration-300 ${contentClassName}`}>{children}</div>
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
