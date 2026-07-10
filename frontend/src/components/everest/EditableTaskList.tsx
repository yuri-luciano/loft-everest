import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { updateGoal } from "@/lib/everest/storage";
import { TASK_LABELS } from "@/lib/everest/tasks";
import type { Goal, GoalTask, TaskStatus } from "@/lib/everest/types";
import { cn } from "@/lib/utils";
import { format, parse, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Check, ListChecks } from "lucide-react";
import { toast } from "sonner";

const TASK_TONE: Record<TaskStatus, string> = {
  nao_iniciado: "bg-slate-100 text-slate-700 border-slate-300",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-300",
  cancelado: "bg-rose-50 text-rose-700 border-rose-300",
  concluido: "bg-emerald-50 text-emerald-700 border-emerald-300",
};

const STATUS_OPTIONS: TaskStatus[] = ["nao_iniciado", "em_andamento", "concluido", "cancelado"];

function formatDeadline(deadline?: string) {
  if (!deadline) return "Sem prazo";
  const d = parse(deadline, "yyyy-MM-dd", new Date());
  return isValid(d) ? format(d, "dd/MM/yyyy") : deadline;
}

function patchTask(goal: Goal, taskId: string, patch: Partial<GoalTask>) {
  const tasks = (goal.tasks || []).map((t) => (t.id === taskId ? { ...t, ...patch } : t));
  updateGoal(goal.id, { tasks });
}

export function EditableTaskList({
  goal,
  readOnly = false,
  className,
}: {
  goal: Goal;
  readOnly?: boolean;
  className?: string;
}) {
  const tasks = goal.tasks || [];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  useEffect(() => {
    if (!editingId) return;
    const task = tasks.find((t) => t.id === editingId);
    if (task) setDraftTitle(task.title);
  }, [editingId, tasks]);

  if (!tasks.length) {
    return (
      <p className="rounded-xl border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
        Nenhuma task cadastrada.
      </p>
    );
  }

  const commitTitle = (task: GoalTask) => {
    const title = draftTitle.trim();
    if (!title) {
      toast.error("Informe o título da task");
      return;
    }
    if (title !== task.title) {
      patchTask(goal, task.id, { title });
      toast.success("Task atualizada");
    }
    setEditingId(null);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-accent">
        <ListChecks className="h-3.5 w-3.5" />
        Tasks
        {!readOnly && (
          <span className="font-normal normal-case tracking-normal text-muted-foreground">
            · clique 2× no nome para editar
          </span>
        )}
      </div>

      {tasks.map((t, index) => {
        const isEditing = editingId === t.id;
        return (
          <div
            key={t.id}
            className={cn(
              "group relative overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br from-white via-white to-orange-50/40",
              "p-3.5 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(195,83,40,0.35)]",
            )}
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-amber-300" />
            <div className="flex flex-wrap items-start gap-3 pl-2">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent/10 text-xs font-black text-accent">
                {index + 1}
              </div>

              <div className="min-w-0 flex-1">
                {isEditing && !readOnly ? (
                  <div className="flex gap-2">
                    <Input
                      autoFocus
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitTitle(t);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => commitTitle(t)}
                      className="h-9"
                    />
                    <Button size="icon" variant="secondary" className="h-9 w-9 shrink-0" onClick={() => commitTitle(t)}>
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="w-full cursor-pointer text-left text-sm font-semibold leading-snug text-foreground"
                    onDoubleClick={(e) => {
                      if (readOnly) return;
                      e.stopPropagation();
                      setEditingId(t.id);
                      setDraftTitle(t.title);
                    }}
                    title={readOnly ? undefined : "Clique duas vezes para editar"}
                  >
                    {t.title}
                  </button>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {readOnly ? (
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] font-semibold", TASK_TONE[t.status])}
                    >
                      {TASK_LABELS[t.status]}
                    </Badge>
                  ) : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          className={cn(
                          "inline-flex cursor-pointer items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold transition hover:scale-[1.02]",
                          TASK_TONE[t.status],
                        )}
                        >
                          {TASK_LABELS[t.status]}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        align="start"
                        className="w-56 rounded-2xl border border-border/60 p-2 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.45)]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          Status da task
                        </div>
                        <div className="space-y-1">
                          {STATUS_OPTIONS.map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => {
                                patchTask(goal, t.id, { status });
                                toast.success("Status atualizado");
                              }}
                              className={cn(
                                "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition hover:bg-secondary/60",
                                t.status === status ? "border-accent/40 bg-accent/5" : "border-transparent",
                              )}
                            >
                              <span className={cn("rounded-full border px-2 py-0.5", TASK_TONE[status])}>
                                {TASK_LABELS[status]}
                              </span>
                              {t.status === status && <Check className="h-3.5 w-3.5 text-accent" />}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}

                  {readOnly ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                      <CalendarIcon className="h-3 w-3" />
                      {formatDeadline(t.deadline)}
                    </span>
                  ) : (
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition hover:border-accent/40 hover:text-accent"
                        >
                          <CalendarIcon className="h-3 w-3" />
                          {formatDeadline(t.deadline)}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        align="start"
                        className="w-auto rounded-2xl border border-slate-200 p-0 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35)]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
                          <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Prazo da task
                          </Label>
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                              patchTask(goal, t.id, { deadline: "" });
                              toast.success("Prazo removido");
                            }}
                          >
                            Remover prazo
                          </Button>
                        </div>
                        <Calendar
                          mode="single"
                          locale={ptBR}
                          selected={
                            t.deadline ? parse(t.deadline, "yyyy-MM-dd", new Date()) : undefined
                          }
                          onSelect={(d) => {
                            if (!d) return;
                            patchTask(goal, t.id, { deadline: format(d, "yyyy-MM-dd") });
                            toast.success("Prazo atualizado");
                          }}
                          className="p-3"
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
