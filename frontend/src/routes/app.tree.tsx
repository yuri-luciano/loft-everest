import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { useGoals, useProfile } from "@/lib/everest/storage";
import { calculateProgress } from "@/lib/everest/smart";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { NewGoalDialog } from "@/components/everest/NewGoalDialog";
import { EditableTaskList } from "@/components/everest/EditableTaskList";
import { GoalDescriptionCard } from "@/components/everest/GoalDescriptionCard";
import { GoalAiAnalysisPanel } from "@/components/everest/GoalAiAnalysisPanel";
import type { Goal } from "@/lib/everest/types";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  Globe2,
  Link2,
  ListChecks,
  Network,
  Pencil,
  Target,
  TrendingUp,
  User,
  X,
} from "lucide-react";

export const Route = createFileRoute("/app/tree")({
  component: Tree,
});

const STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  enviada: "Aguardando aprovação",
  aprovada: "Aprovada",
  em_andamento: "Em andamento",
  em_risco: "Em risco",
  concluida: "Concluída",
  reprovada: "Reprovada",
  devolvida: "Devolvida",
};

/** Vertical center of the connector tip inside a balloon panel. */
const BALLOON_TIP_Y = 70;

function formatDeadline(deadline?: string) {
  if (!deadline) return "Sem prazo";
  return new Date(deadline).toLocaleDateString("pt-BR");
}

function StylishConnector() {
  return (
    <div className="relative flex h-0 w-14 shrink-0 items-center">
      <svg
        className="absolute inset-0 h-10 w-full -translate-y-1/2 overflow-visible"
        viewBox="0 0 56 40"
        fill="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="tree-link-grad" x1="0" y1="20" x2="56" y2="20" gradientUnits="userSpaceOnUse">
            <stop stopColor="#c35328" stopOpacity="0.15" />
            <stop offset="0.45" stopColor="#c35328" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fd7e49" stopOpacity="0.75" />
          </linearGradient>
          <filter id="tree-link-glow" x="-40%" y="-120%" width="180%" height="340%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Soft glow underlay */}
        <path
          d="M2 20 C 18 20, 28 20, 42 20"
          stroke="#c35328"
          strokeWidth="6"
          strokeOpacity="0.18"
          strokeLinecap="round"
          filter="url(#tree-link-glow)"
        />
        {/* Main curved stroke */}
        <path
          d="M2 20 C 16 20, 26 12, 38 20 S 50 28, 52 20"
          stroke="url(#tree-link-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="animate-[tree-pulse_2.4s_ease-in-out_infinite]"
        />
        {/* Dashed energy trail */}
        <path
          d="M4 20 C 16 20, 26 12, 38 20 S 48 28, 50 20"
          stroke="#fd7e49"
          strokeWidth="1"
          strokeLinecap="round"
          strokeDasharray="3 5"
          strokeOpacity="0.7"
          className="animate-[tree-dash_1.8s_linear_infinite]"
        />
      </svg>
      <div className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-accent bg-white shadow-[0_0_10px_rgba(195,83,40,0.55)]" />
      <div className="absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-accent bg-gradient-to-br from-orange-100 to-white shadow-[0_0_14px_rgba(195,83,40,0.65)]">
        <div className="absolute inset-1 rounded-full bg-accent/80 animate-pulse" />
      </div>
    </div>
  );
}

function centerYRelativeTo(el: HTMLElement, container: HTMLElement) {
  const elRect = el.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  return elRect.top - containerRect.top + elRect.height / 2 + container.scrollTop;
}

function Tree() {
  const goals = useGoals();
  const profile = useProfile();
  const [selectedGlobalId, setSelectedGlobalId] = useState<string | null>(null);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [linkedTop, setLinkedTop] = useState(0);
  const [detailTop, setDetailTop] = useState(0);

  const canvasRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const globalCardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const linkedCardRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const globals = useMemo(
    () => goals.filter((g) => g.type === "organizacional"),
    [goals],
  );

  const childrenOf = useCallback(
    (id: string) => goals.filter((g) => g.parentGoalId === id && g.type !== "organizacional"),
    [goals],
  );

  const selectedGlobal = globals.find((g) => g.id === selectedGlobalId) ?? null;
  const linkedGoals = selectedGlobal ? childrenOf(selectedGlobal.id) : [];
  const selectedGoal = linkedGoals.find((g) => g.id === selectedGoalId) ?? null;

  const totalLinked = goals.filter((g) => g.type !== "organizacional" && g.parentGoalId).length;
  const orphanCount = goals.filter((g) => g.type !== "organizacional" && !g.parentGoalId).length;
  const avgProgress = globals.length
    ? Math.round(
        globals.reduce((s, g) => {
          const children = childrenOf(g.id);
          if (!children.length) return s + calculateProgress(g);
          return s + Math.round(children.reduce((a, c) => a + calculateProgress(c), 0) / children.length);
        }, 0) / globals.length,
      )
    : 0;

  const globalProgress = (g: Goal) => {
    const children = childrenOf(g.id);
    if (!children.length) return calculateProgress(g);
    return Math.round(children.reduce((s, c) => s + calculateProgress(c), 0) / children.length);
  };

  const closeBalloons = useCallback(() => {
    setSelectedGlobalId(null);
    setSelectedGoalId(null);
  }, []);

  const selectGlobal = (id: string) => {
    setSelectedGlobalId((prev) => (prev === id ? null : id));
    setSelectedGoalId(null);
  };

  const selectGoal = (id: string) => {
    setSelectedGoalId((prev) => (prev === id ? null : id));
  };

  const setGlobalCardRef = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) globalCardRefs.current.set(id, el);
    else globalCardRefs.current.delete(id);
  }, []);

  const setLinkedCardRef = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) linkedCardRefs.current.set(id, el);
    else linkedCardRefs.current.delete(id);
  }, []);

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row || !selectedGlobalId) {
      setLinkedTop(0);
      setDetailTop(0);
      return;
    }

    const globalEl = globalCardRefs.current.get(selectedGlobalId);
    if (globalEl) {
      const center = centerYRelativeTo(globalEl, row);
      setLinkedTop(Math.max(0, center - BALLOON_TIP_Y));
    }

    if (!selectedGoalId) {
      setDetailTop(0);
      return;
    }

    const linkedEl = linkedCardRefs.current.get(selectedGoalId);
    if (linkedEl) {
      const center = centerYRelativeTo(linkedEl, row);
      setDetailTop(Math.max(0, center - BALLOON_TIP_Y));
    }
  }, [selectedGlobalId, selectedGoalId, linkedGoals.length, globals.length]);

  // Click outside balloons / cards closes them
  useEffect(() => {
    if (!selectedGlobalId && !selectedGoalId) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Keep open when interacting with dialogs / portals
      if (target.closest('[role="dialog"]') || target.closest("[data-radix-popper-content-wrapper]")) return;
      // Keep open when clicking a goal card or an open balloon panel
      if (target.closest(".goal-clickable") || target.closest("[data-tree-balloon]")) return;
      closeBalloons();
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [selectedGlobalId, selectedGoalId, closeBalloons]);

  return (
    <div>
      <style>{`
        @keyframes tree-dash {
          to { stroke-dashoffset: -24; }
        }
        @keyframes tree-pulse {
          0%, 100% { opacity: 0.75; }
          50% { opacity: 1; }
        }
      `}</style>

      <NewGoalDialog
        existing={editingGoal ?? undefined}
        open={!!editingGoal}
        onOpenChange={(open) => {
          if (!open) setEditingGoal(null);
        }}
      />

      <PageHeader
        title="Árvore de metas"
        subtitle="Mapa mental: clique em uma meta global para ver as metas ligadas e, em seguida, as tasks."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Metas globais" value={globals.length} icon={<Globe2 className="h-5 w-5" />} accent="primary" />
        <StatCard label="Metas ligadas" value={totalLinked} icon={<Link2 className="h-5 w-5" />} accent="warm" />
        <StatCard label="Progresso médio" value={`${avgProgress}%`} icon={<TrendingUp className="h-5 w-5" />} accent="primary" />
        <StatCard label="Sem vínculo" value={orphanCount} icon={<AlertTriangle className="h-5 w-5" />} accent="danger" />
      </div>

      {globals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 p-12 text-center text-sm text-muted-foreground">
          Nenhuma meta global cadastrada ainda.
        </div>
      ) : (
        <div ref={canvasRef} className="relative min-h-[560px] overflow-x-auto pb-8">
          <div ref={rowRef} className="flex min-w-max items-start gap-0">
            {/* Column 1 */}
            <div className="w-[300px] shrink-0 space-y-3">
              <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-white/70">
                <Network className="h-3.5 w-3.5" />
                Metas globais
              </div>
              {globals.map((g) => {
                const linked = childrenOf(g.id).length;
                const progress = globalProgress(g);
                const active = selectedGlobalId === g.id;
                return (
                  <button
                    key={g.id}
                    ref={(el) => setGlobalCardRef(g.id, el)}
                    type="button"
                    onClick={() => selectGlobal(g.id)}
                    className={cn(
                      "goal-clickable group relative flex min-h-[156px] w-full flex-col overflow-hidden rounded-2xl border-y border-r border-transparent bg-white/80 p-4 text-left transition-all duration-300",
                      "shadow-[0_10px_28px_-12px_rgba(15,23,42,0.35)] backdrop-blur",
                      active
                        ? "ring-2 ring-accent/35 shadow-[0_16px_40px_-12px_rgba(195,83,40,0.45)]"
                        : "hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-14px_rgba(195,83,40,0.35)]",
                    )}
                  >
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                      style={{ background: "linear-gradient(to bottom, #1db191, #14876f)" }}
                    />
                    <div className="mb-2 flex items-start justify-between gap-2 pl-1">
                      <div
                        className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-md"
                        style={{ background: "var(--gradient-primary)" }}
                      >
                        <Globe2 className="h-4 w-4" />
                      </div>
                      <ChevronRight className={cn("h-4 w-4 text-accent transition", active && "translate-x-0.5")} />
                    </div>
                    <div className="flex-1 pl-1 text-sm font-bold leading-snug break-words">{g.name}</div>
                    <div className="mt-3 space-y-2 pl-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>Progresso</span>
                        <span className="font-semibold text-foreground">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5 [&>div]:bg-primary" />
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-[10px]">
                          <Target className="mr-1 h-3 w-3" />
                          {linked} ligada(s)
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          <Calendar className="mr-1 h-3 w-3" />
                          {formatDeadline(g.deadline)}
                        </Badge>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedGlobal && (
              <>
                <div className="flex shrink-0" style={{ paddingTop: linkedTop + BALLOON_TIP_Y }}>
                  <StylishConnector />
                </div>

                <div className="relative w-[380px] shrink-0" style={{ marginTop: linkedTop }}>
                  <div
                    className="absolute -left-2 h-4 w-4 rotate-45 border-b border-l border-accent/30 bg-white/85 shadow-sm"
                    style={{ top: BALLOON_TIP_Y - 8 }}
                  />
                  <div
                    data-tree-balloon
                    className="rounded-3xl border border-accent/25 bg-white/75 p-4 shadow-[0_24px_60px_-20px_rgba(195,83,40,0.4)] backdrop-blur-xl"
                  >
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Metas ligadas</div>
                        <div className="mt-0.5 text-xs leading-snug break-words text-muted-foreground">
                          {selectedGlobal.name}
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 shrink-0"
                        onClick={closeBalloons}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {linkedGoals.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                        Nenhuma meta conectada a esta global.
                      </p>
                    ) : (
                      <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
                        {linkedGoals.map((g) => {
                          const progress = calculateProgress(g);
                          const active = selectedGoalId === g.id;
                          return (
                            <button
                              key={g.id}
                              ref={(el) => setLinkedCardRef(g.id, el)}
                              type="button"
                              onClick={() => selectGoal(g.id)}
                              className={cn(
                                "goal-clickable relative flex min-h-[120px] w-full flex-col overflow-hidden rounded-2xl border-y border-r border-transparent bg-white/75 p-3 pl-4 text-left backdrop-blur-xl transition",
                                "shadow-[0_10px_28px_-12px_rgba(15,23,42,0.32)]",
                                active
                                  ? "bg-orange-50/90 ring-2 ring-accent/25 shadow-[0_14px_34px_-12px_rgba(195,83,40,0.4)]"
                                  : "hover:-translate-y-0.5 hover:bg-orange-50/50 hover:shadow-[0_14px_32px_-12px_rgba(195,83,40,0.3)]",
                              )}
                            >
                              <div
                                className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                                style={{ background: "linear-gradient(to bottom, #fdba74, #c35328)" }}
                              />
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-semibold leading-snug break-words">{g.name}</div>
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    <Badge variant="outline" className="text-[10px]">
                                      {STATUS_LABELS[g.status] ?? g.status}
                                    </Badge>
                                    <Badge variant="outline" className="text-[10px]">
                                      SMART {g.smart?.score ?? "?"}
                                    </Badge>
                                  </div>
                                </div>
                                <ChevronRight
                                  className={cn("mt-0.5 h-4 w-4 shrink-0 text-accent", active && "translate-x-0.5")}
                                />
                              </div>
                              <div className="mt-auto pt-2">
                                <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
                                  <span>Progresso</span>
                                  <span className="font-semibold text-foreground">{progress}%</span>
                                </div>
                                <Progress value={progress} className="h-1.5 [&>div]:bg-accent" />
                                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                                  <span className="inline-flex items-center gap-1">
                                    <User className="h-3 w-3" /> {g.ownerName}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="h-3 w-3" /> {formatDeadline(g.deadline)}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <ListChecks className="h-3 w-3" /> {g.tasks?.length ?? 0} tasks
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {selectedGoal && (
              <>
                <div className="flex shrink-0" style={{ paddingTop: detailTop + BALLOON_TIP_Y }}>
                  <StylishConnector />
                </div>

                <div className="relative w-[420px] shrink-0" style={{ marginTop: detailTop }}>
                  <div
                    className="absolute -left-2 h-4 w-4 rotate-45 border-b border-l border-accent/30 bg-white/85 shadow-sm"
                    style={{ top: BALLOON_TIP_Y - 8 }}
                  />
                  <div
                    data-tree-balloon
                    className="relative overflow-hidden rounded-3xl border border-accent/25 bg-white/75 p-4 shadow-[0_24px_60px_-20px_rgba(195,83,40,0.4)] backdrop-blur-xl"
                  >
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
                      style={{ background: "linear-gradient(to bottom, #fdba74, #c35328)" }}
                    />
                    <div className="relative mb-3 flex items-start justify-between gap-2 pl-1">
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Detalhe da meta</div>
                        <div className="mt-0.5 text-sm font-bold leading-snug break-words">{selectedGoal.name}</div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        {profile?.email &&
                          selectedGoal.ownerEmail.toLowerCase() === profile.email.toLowerCase() && (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              title="Editar"
                              onClick={() => setEditingGoal(selectedGoal)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setSelectedGoalId(null)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="relative mb-3 flex flex-wrap gap-1.5 pl-1">
                      <Badge variant="outline" className="text-[10px]">
                        {STATUS_LABELS[selectedGoal.status] ?? selectedGoal.status}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        Prazo: {formatDeadline(selectedGoal.deadline)}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        SMART {selectedGoal.smart?.score ?? "?"}
                      </Badge>
                    </div>

                    {selectedGoal.description !== undefined && (
                      <div className="relative mb-3 pl-1">
                        <GoalDescriptionCard
                          goal={selectedGoal}
                          readOnly={
                            !(
                              profile?.email &&
                              selectedGoal.ownerEmail.toLowerCase() === profile.email.toLowerCase()
                            )
                          }
                        />
                      </div>
                    )}

                    <div className="relative mb-4 pl-1">
                      <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
                        <span>Progresso</span>
                        <span className="font-semibold text-foreground">{calculateProgress(selectedGoal)}%</span>
                      </div>
                      <Progress value={calculateProgress(selectedGoal)} className="h-1.5 [&>div]:bg-accent" />
                    </div>

                    <div className="relative pl-1">
                      <EditableTaskList
                        goal={selectedGoal}
                        readOnly={
                          !(
                            profile?.email &&
                            selectedGoal.ownerEmail.toLowerCase() === profile.email.toLowerCase()
                          )
                        }
                      />
                    </div>

                    {selectedGoal.type !== "organizacional" && (
                      <div className="relative mt-3 pl-1">
                        <GoalAiAnalysisPanel goal={selectedGoal} />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
