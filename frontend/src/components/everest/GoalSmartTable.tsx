import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, Pencil, Copy, Trash2, Calendar } from "lucide-react";
import type { Goal } from "@/lib/everest/types";
import { calculateProgress } from "@/lib/everest/smart";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { SmartIndicatorsCluster } from "@/components/everest/SmartIndicatorsCluster";
import { EditableTaskList } from "@/components/everest/EditableTaskList";
import { GoalDescriptionCard } from "@/components/everest/GoalDescriptionCard";
import { GoalAiAnalysisPanel } from "@/components/everest/GoalAiAnalysisPanel";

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

function smartVerdict(goal: Goal, letter: "S" | "M" | "A" | "R" | "T"): boolean {
  const v = goal.smart?.verdicts?.[letter];
  if (v) return v === "Sim";
  return (goal.smart?.scores?.[letter] ?? 0) >= 100;
}

function formatDeadline(deadline?: string) {
  if (!deadline) return "Sem prazo";
  return new Date(deadline).toLocaleDateString("pt-BR");
}

export function GoalSmartTable({
  goals,
  compact = false,
  currentUserEmail,
  onEdit,
  onDuplicate,
  onDelete,
  emptyMessage = "Nenhuma meta para exibir.",
  openGoalId,
  onOpenGoalIdChange,
  glassWhenExpanded = false,
}: {
  goals: Goal[];
  compact?: boolean;
  currentUserEmail?: string;
  onEdit?: (goal: Goal) => void;
  onDuplicate?: (goal: Goal) => void;
  onDelete?: (goal: Goal) => void;
  emptyMessage?: string;
  /** Controlled expanded goal id (e.g. from home suggestions). */
  openGoalId?: string | null;
  onOpenGoalIdChange?: (id: string | null) => void;
  /** Subtle glass on expanded card (home priority panel). */
  glassWhenExpanded?: boolean;
}) {
  const [internalOpenId, setInternalOpenId] = useState<string | null>(null);
  const openId = openGoalId !== undefined ? openGoalId : internalOpenId;
  const setOpenId = onOpenGoalIdChange ?? setInternalOpenId;

  if (!goals.length) {
    return (
      <div className="rounded-xl border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {goals.map((g) => {
        const smart = g.smart;
        const score = smart?.score ?? null;
        const open = openId === g.id;
        const progress = calculateProgress(g);
        const isOwner = Boolean(
          currentUserEmail && g.ownerEmail.toLowerCase() === currentUserEmail.toLowerCase(),
        );
        const canEdit = Boolean(onEdit && isOwner);
        const glassOpen = glassWhenExpanded && open;

        return (
          <Collapsible key={g.id} open={open} onOpenChange={(o) => setOpenId(o ? g.id : null)}>
            <div
              id={`goal-card-${g.id}`}
              className={cn(
                "relative overflow-hidden rounded-2xl border border-white/28 shadow-[var(--shadow-soft)] transition-[background-color,backdrop-filter,border-color] duration-300",
                glassOpen ? "everest-goal-expanded-open" : "bg-white/80 backdrop-blur-xl",
                g.type !== "organizacional" && "pl-0",
              )}
            >
              {g.type !== "organizacional" && (
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1.5"
                  style={{ background: "linear-gradient(to bottom, #fdba74, #c35328)" }}
                />
              )}
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "goal-clickable flex w-full flex-wrap items-center gap-3 text-left transition hover:bg-accent/5",
                    compact ? "p-3" : "p-4",
                    g.type !== "organizacional" && "pl-5",
                  )}
                >
                  <ChevronDown
                    className={cn("h-4 w-4 shrink-0 text-accent transition", open && "rotate-180")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{g.name}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {STATUS_LABELS[g.status] ?? g.status}
                      </Badge>
                      {!compact && (
                        <Badge variant="outline" className="text-[10px]">
                          • {(g.tasks?.length ?? 0)} ações
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {!compact && <span>{g.kpi || "Sem KPI"} · {g.area}</span>}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDeadline(g.deadline)}
                      </span>
                    </div>
                    <div className={cn("w-full min-w-[140px]", compact ? "mt-2" : "mt-3")}>
                      <div className="mb-1 flex justify-between text-[10px] text-muted-foreground">
                        <span>Progresso da meta</span>
                        <span className="font-semibold text-foreground">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5 [&>div]:bg-accent" />
                    </div>
                  </div>
                  {g.type !== "organizacional" && (
                    <SmartIndicatorsCluster
                      score={score}
                      verdicts={{
                        S: smartVerdict(g, "S"),
                        M: smartVerdict(g, "M"),
                        A: smartVerdict(g, "A"),
                        R: smartVerdict(g, "R"),
                        T: smartVerdict(g, "T"),
                      }}
                      criticity={smart?.criticity}
                    />
                  )}
                </button>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div
                  className={cn(
                    "space-y-3 border-t px-4 py-4 text-sm",
                    glassOpen
                      ? "border-border/40 bg-transparent"
                      : "border-border/60 bg-orange-50/30",
                    g.type !== "organizacional" && "pl-5",
                  )}
                >
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge variant="outline">{g.type}</Badge>
                  </div>

                  <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <GoalDescriptionCard goal={g} readOnly={!isOwner} />
                  </div>

                  {(g.tasks?.length ?? 0) > 0 && (
                    <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                      <EditableTaskList goal={g} readOnly={!isOwner} />
                    </div>
                  )}

                  {g.type !== "organizacional" && <GoalAiAnalysisPanel goal={g} />}

                  {(canEdit || onDuplicate || onDelete) && (
                    <div className="flex flex-wrap gap-2 border-t border-border/40 pt-3">
                      {canEdit && (
                        <Button size="sm" variant="outline" onClick={() => onEdit?.(g)}>
                          <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                        </Button>
                      )}
                      {onDuplicate && (
                        <Button size="sm" variant="ghost" onClick={() => onDuplicate(g)}>
                          <Copy className="mr-1 h-3.5 w-3.5" /> Duplicar
                        </Button>
                      )}
                      {onDelete && (
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(g)}>
                          <Trash2 className="mr-1 h-3.5 w-3.5" /> Excluir
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </div>
  );
}
