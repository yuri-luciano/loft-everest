import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Hash, FolderKanban, Plus, Trash2, X, Send, Save, Users, Target, Info, ListChecks, Compass, ArrowLeft, ArrowRight, Check, CalendarIcon, Maximize2, Pencil } from "lucide-react";
import { format, parse, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { newId, useGoals, useProfile } from "@/lib/everest/storage";
import { saveGoalWithAudit } from "@/lib/everest/smart-ai";
import { createDefaultTasks, MIN_GOAL_TASKS, TASK_LABELS, validateGoalTasks } from "@/lib/everest/tasks";
import { AiAuditScanningModal } from "@/components/everest/AiAuditScanningModal";
import { GlobalGoalSelect } from "@/components/everest/GlobalGoalSelect";
import type { Goal, GoalKind, GoalTask, TaskStatus } from "@/lib/everest/types";

const TASK_TONE: Record<TaskStatus, string> = {
  nao_iniciado: "bg-slate-100 text-slate-700 border-slate-300",
  em_andamento: "bg-amber-50 text-amber-700 border-amber-300",
  cancelado: "bg-rose-50 text-rose-700 border-rose-300",
  concluido: "bg-emerald-50 text-emerald-700 border-emerald-300",
};

const ACCENT = "#c35328"; // warm orange, matches --gradient-warm start

export function NewGoalDialog({
  children,
  existing,
  open: controlledOpen,
  onOpenChange,
}: {
  children?: ReactNode;
  existing?: Goal;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const isEdit = Boolean(existing);

  const [step, setStep] = useState<"kind" | "form">(isEdit ? "form" : "kind");
  const [kind, setKind] = useState<GoalKind>(existing?.goalKind ?? "numerica");
  const [auditing, setAuditing] = useState(false);

  useEffect(() => {
    if (existing) {
      setStep("form");
      setKind(existing.goalKind ?? "numerica");
    }
  }, [existing]);

  const reset = () => {
    if (!isEdit) {
      setStep("kind");
      setKind("numerica");
    }
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) reset();
        }}
      >
        {!isEdit && children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
        <DialogContent className="max-h-[94vh] gap-0 overflow-hidden p-0 sm:max-w-4xl">
          {step === "kind" && !isEdit ? (
            <KindStep
              onPick={(k) => { setKind(k); setStep("form"); }}
            />
          ) : (
            <FormStep
              key={existing?.id ?? `new-${kind}`}
              kind={kind}
              existing={existing}
              onBack={isEdit ? () => setOpen(false) : () => setStep("kind")}
              onDone={() => { setOpen(false); reset(); }}
              onAuditChange={setAuditing}
              isEdit={isEdit}
            />
          )}
        </DialogContent>
      </Dialog>
      <AiAuditScanningModal open={auditing} />
    </>
  );
}

function KindStep({ onPick }: { onPick: (k: GoalKind) => void }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/8 via-accent/5 to-transparent" />
      <div className="relative p-8">
        <DialogHeader className="mb-6 space-y-2 text-left">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Compass className="h-3 w-3" /> Passo 1 de 2
          </div>
          <DialogTitle className="text-3xl font-black tracking-tight">Que tipo de meta você quer criar?</DialogTitle>
          <DialogDescription className="text-base">Escolha o formato que melhor descreve o resultado desejado.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 md:grid-cols-2">
        <KindCard
          icon={<Hash className="h-6 w-6" />}
          title="Meta numérica"
          desc="Baseada em um KPI mensurável — valor inicial, alvo e unidade."
          bullets={["Ideal para receita, NPS, SLA", "Progresso automático pelo valor", "Análise SMART completa"]}
          onClick={() => onPick("numerica")}
          accent="var(--gradient-primary)"
        />
        <KindCard
          icon={<FolderKanban className="h-6 w-6" />}
          title="Meta projeto"
          desc="Baseada em entregas e tasks — quebre em passos com status."
          bullets={["Ideal para lançamentos", "Progresso pelas tasks concluídas", "Kanban de entregas"]}
          onClick={() => onPick("projeto")}
          accent="var(--gradient-warm)"
        />
        </div>
      </div>
    </div>
  );
}

function KindCard({ icon, title, desc, bullets, onClick, accent }: { icon: ReactNode; title: string; desc: string; bullets: string[]; onClick: () => void; accent: string }) {
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-border/60 bg-white/75 p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/35 hover:shadow-[var(--shadow-glow)]"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-25 blur-3xl transition-opacity duration-300 group-hover:opacity-60" style={{ background: accent }} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 opacity-90" style={{ background: accent }} />
      <div className="relative">
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg ring-1 ring-white/40" style={{ background: accent }}>
          {icon}
        </div>
        <div className="text-xl font-bold tracking-tight">{title}</div>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
        <ul className="mt-4 space-y-1.5">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2 text-xs text-muted-foreground">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ background: accent }} />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </button>
  );
}

function FormStep({
  kind,
  onBack,
  onDone,
  onAuditChange,
  existing,
  isEdit = false,
}: {
  kind: GoalKind;
  onBack: () => void;
  onDone: () => void;
  onAuditChange?: (auditing: boolean) => void;
  existing?: Goal;
  isEdit?: boolean;
}) {
  const profile = useProfile();
  const goals = useGoals();
  const navigate = useNavigate();

  const globalGoals = goals.filter((g) => g.type === "organizacional");

  const [g, setG] = useState<Goal>(() =>
    existing
      ? {
          ...existing,
          tasks: existing.tasks?.length ? existing.tasks : createDefaultTasks(),
          assignees: existing.assignees?.length ? existing.assignees : profile?.email ? [profile.email] : [],
        }
      : {
    id: "",
    name: "",
    description: "",
    ownerEmail: profile?.email || "",
    ownerName: profile?.fullName || "",
    area: profile?.area || "",
    team: profile?.team || "",
    manager: profile?.manager || "",
    cycle: profile?.cycle || "",
    type: "individual",
    category: "receita",
    kpi: "",
    startValue: 0,
    currentValue: 0,
    targetValue: 0,
    unit: kind === "numerica" ? "%" : "outro",
    deadline: "",
    weight: 1,
    confidence: "media",
    status: "rascunho",
    evidence: "",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    goalKind: kind,
    tasks: createDefaultTasks(),
    assignees: profile?.email ? [profile.email] : [],
  });

  const [assigneeInput, setAssigneeInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);

  const set = <K extends keyof Goal>(k: K, v: Goal[K]) => setG((s) => ({ ...s, [k]: v }));

  const setType = (type: Goal["type"]) => {
    setG((s) => {
      const creator = (profile?.email || s.ownerEmail || "").toLowerCase();
      if (type === "individual") {
        return {
          ...s,
          type,
          assignees: creator ? [creator] : [],
        };
      }
      return { ...s, type };
    });
    setAssigneeInput("");
  };

  const addAssignee = () => {
    if (g.type !== "coletiva") {
      toast.error("Só é possível adicionar responsáveis em metas coletivas");
      return;
    }
    const email = assigneeInput.trim().toLowerCase();
    if (!email) return;
    if (g.assignees?.includes(email)) return;
    setG((s) => ({ ...s, assignees: [...(s.assignees || []), email] }));
    setAssigneeInput("");
  };
  const removeAssignee = (email: string) => {
    if (g.type !== "coletiva") return;
    if (email === profile?.email.toLowerCase()) return;
    setG((s) => ({ ...s, assignees: (s.assignees || []).filter((e) => e !== email) }));
  };

  const addTask = () => {
    const t: GoalTask = { id: newId("task"), title: "", status: "nao_iniciado", createdAt: new Date().toISOString() };
    setG((s) => ({ ...s, tasks: [...(s.tasks || []), t] }));
  };
  const updateTask = (id: string, patch: Partial<GoalTask>) => {
    setG((s) => ({ ...s, tasks: (s.tasks || []).map((t) => (t.id === id ? { ...t, ...patch } : t)) }));
  };
  const removeTask = (id: string) => {
    if ((g.tasks || []).length <= MIN_GOAL_TASKS) {
      toast.error(`A meta deve ter no mínimo ${MIN_GOAL_TASKS} tasks`);
      return;
    }
    setG((s) => ({ ...s, tasks: (s.tasks || []).filter((t) => t.id !== id) }));
  };

  const steps = useMemo(() => {
    const base = [
      { key: "vinculo", label: "Vínculo", icon: Target },
      { key: "info", label: "Meta & Tasks", icon: Info },
      { key: "atribuicao", label: "Atribuição", icon: Users },
    ];
    if (kind === "numerica") base.push({ key: "kpi", label: "Indicador", icon: Hash });
    return base;
  }, [kind]);

  const validateStep = (idx: number): string | null => {
    const key = steps[idx].key;
    if (key === "vinculo" && !g.parentGoalId) return "Vincule a meta a uma meta global";
    if (key === "info") {
      if (!g.name.trim()) return "Dê um nome à meta";
      if (!g.deadline) return "Defina um prazo final";
      const taskErr = validateGoalTasks(g.tasks);
      if (taskErr) return taskErr;
    }
    if (key === "atribuicao" && !g.manager.trim()) return "Informe o gestor responsável";
    if (key === "kpi" && (!g.kpi.trim() || !g.targetValue)) return "Informe KPI e valor alvo";
    return null;
  };

  const goNext = () => {
    const err = validateStep(currentStep);
    if (err) { toast.error(err); return; }
    setCurrentStep((s) => Math.min(steps.length - 1, s + 1));
  };
  const goPrev = () => setCurrentStep((s) => Math.max(0, s - 1));

  const persist = async (status: Goal["status"]) => {
    for (let i = 0; i < steps.length; i++) {
      const err = validateStep(i);
      if (err) { setCurrentStep(i); toast.error(err); return; }
    }

    const creator = (profile?.email || g.ownerEmail || "").toLowerCase();
    const draft: Goal = {
      ...g,
      area: profile?.area || g.area,
      team: profile?.team || g.team,
      assignees:
        g.type === "coletiva"
          ? g.assignees?.length
            ? g.assignees
            : creator
              ? [creator]
              : []
          : creator
            ? [creator]
            : [],
      status,
      updatedAt: new Date().toISOString(),
    };

    // Close the form immediately; keep the AI scanning modal visible while auditing.
    onDone();
    onAuditChange?.(true);
    let saved: Goal | null = null;
    try {
      saved = await saveGoalWithAudit(draft);
      if (isEdit) {
        toast.success("Meta atualizada e reanalisada pela IA");
      } else {
        toast.success(status === "enviada" ? "Meta enviada para aprovação" : "Rascunho salvo");
      }
    } catch {
      toast.error("Não foi possível salvar a meta. Tente novamente.");
    } finally {
      onAuditChange?.(false);
    }
    if (!isEdit && saved) {
      navigate({ to: "/app/goals/$id", params: { id: saved.id } });
    }
  };

  const kindAccent = "var(--gradient-warm)";
  const kindLabel = kind === "numerica" ? "Meta numérica" : "Meta projeto";
  const KindIcon = kind === "numerica" ? Hash : FolderKanban;
  const stepKey = steps[currentStep].key;
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="flex max-h-[94vh] flex-col">
      {/* Header hero */}
      <div className="relative border-b border-slate-200 bg-white/75 px-8 pb-5 pt-6">
        <button onClick={onBack} className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> {isEdit ? "Fechar" : "Trocar tipo de meta"}
        </button>
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-md" style={{ background: kindAccent }}>
            <KindIcon className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: ACCENT, borderColor: `${ACCENT}33`, background: `${ACCENT}0d` }}>
              {kindLabel} · Passo {currentStep + 1} de {steps.length}
            </div>
            <DialogTitle className="mt-1.5 text-2xl font-black tracking-tight leading-tight">
              {isEdit ? "Editar meta" : "Configure sua meta"}
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">Campos com * são obrigatórios. Você pode salvar rascunho a qualquer momento.</DialogDescription>
          </div>
        </div>

        {/* Stepper */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto">
          {steps.map((s, i) => {
            const done = i < currentStep;
            const active = i === currentStep;
            const Icon = s.icon;
            return (
              <button
                key={s.key}
                onClick={() => setCurrentStep(i)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-transparent text-white shadow-sm"
                    : done
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-300 bg-white text-muted-foreground hover:bg-slate-50"
                }`}
                style={active ? { background: kindAccent } : undefined}
              >
                <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${active ? "bg-white/25" : done ? "bg-emerald-200 text-emerald-800" : "bg-slate-100"}`}>
                  {done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto bg-slate-50/50 px-8 py-6">
        {stepKey === "vinculo" && (
        <Section icon={<Target className="h-4 w-4" />} title="Vínculo estratégico" desc="Toda meta precisa nascer conectada a uma meta global." required>
          <div>
            <Label className="mb-1.5 block">Meta global (obrigatório)</Label>
            {globalGoals.length === 0 ? (
              <div className="flex items-start gap-2 rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 text-sm text-amber-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                Nenhuma meta global cadastrada ainda. Peça a um admin para criar uma meta do tipo "organizacional".
                </span>
              </div>
            ) : (
              <GlobalGoalSelect
                goals={goals}
                value={g.parentGoalId}
                onValueChange={(v) => set("parentGoalId", v)}
              />
            )}
          </div>
        </Section>
        )}

        {stepKey === "info" && (
        <Section icon={<Info className="h-4 w-4" />} title="Informações básicas" desc="O essencial para entender do que se trata." required>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label className="mb-1.5 block">Nome da meta *</Label>
              <Input value={g.name} onChange={(e) => set("name", e.target.value)} placeholder={kind === "numerica" ? "Ex: Aumentar NPS em 15 pontos" : "Ex: Lançar novo onboarding do produto"} />
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1.5 block">Descrição da meta</Label>
              <DescriptionField value={g.description} onChange={(v) => set("description", v)} placeholder="Contexto, motivação e resultado esperado." />
            </div>
            <div>
              <Label className="mb-1.5 block">Prazo final *</Label>
              <DateField value={g.deadline} onChange={(v) => set("deadline", v)} placeholder="Selecione o prazo" />
            </div>
            <div>
              <Label className="mb-1.5 block">Tipo de meta *</Label>
              <Select value={g.type} onValueChange={(v) => setType(v as Goal["type"])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="coletiva">Coletiva</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Peso</Label>
              <Input type="number" min={1} value={g.weight} onChange={(e) => set("weight", Number(e.target.value) || 1)} />
            </div>
          </div>
          <div className="mt-6 border-t border-slate-200 pt-5">
              <div className="mb-3 flex items-center gap-2">
                <ListChecks className="h-4 w-4" style={{ color: ACCENT }} />
                <h4 className="text-sm font-bold">Tasks da meta *</h4>
                <span className="text-xs text-muted-foreground">
                  — preencha as {MIN_GOAL_TASKS} entregas para avançar.
                </span>
              </div>
              <div className="space-y-3">
                {(g.tasks || []).map((t, index) => (
                  <div
                    key={t.id}
                    className="group relative overflow-hidden rounded-2xl border border-white/35 bg-white/75 p-3.5 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(195,83,40,0.35)]"
                  >
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-1"
                      style={{ background: "linear-gradient(to bottom, #fdba74, #c35328)" }}
                    />
                    <div className="flex flex-wrap items-start gap-3 pl-2">
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-50 text-xs font-black text-accent">
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1 space-y-2.5">
                        <Input
                          value={t.title}
                          onChange={(e) => updateTask(t.id, { title: e.target.value })}
                          placeholder={`Título da task ${index + 1}`}
                          className="h-auto border-0 bg-transparent px-0 py-0 text-sm font-semibold shadow-none focus-visible:ring-0"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <Select value={t.status} onValueChange={(v) => updateTask(t.id, { status: v as TaskStatus })}>
                            <SelectTrigger className="h-auto w-auto gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold shadow-none [&>svg]:h-3 [&>svg]:w-3">
                              <SelectValue>
                                <span className={cn("inline-flex items-center rounded-full border px-1.5 py-0.5", TASK_TONE[t.status])}>
                                  {TASK_LABELS[t.status]}
                                </span>
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              {(Object.keys(TASK_LABELS) as TaskStatus[]).map((s) => (
                                <SelectItem key={s} value={s}>{TASK_LABELS[s]}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="w-[150px]">
                            <DateField
                              value={t.deadline || ""}
                              onChange={(v) => updateTask(t.id, { deadline: v })}
                              placeholder="Sem prazo"
                              compact
                            />
                          </div>
                          {(g.tasks || []).length > MIN_GOAL_TASKS && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="ml-auto h-8 w-8 text-destructive opacity-0 transition group-hover:opacity-100"
                              onClick={() => removeTask(t.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" className="w-full border-dashed" onClick={addTask}>
                  <Plus className="mr-2 h-4 w-4" />Adicionar task
                </Button>
              </div>
            </div>
        </Section>
        )}

        {stepKey === "atribuicao" && (
        <Section icon={<Users className="h-4 w-4" />} title="Atribuição" desc="Quem lidera e quem participa da meta." required>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label className="mb-1.5 block">Gestor responsável *</Label>
              <Input value={g.manager} onChange={(e) => set("manager", e.target.value)} placeholder="Nome ou e-mail do gestor" />
            </div>
            <div className="md:col-span-2">
              <Label className="mb-1.5 block">Responsáveis</Label>
              <div className="mb-2 flex flex-wrap gap-2">
                {(g.assignees || []).map((email) => (
                  <Badge key={email} variant="secondary" className="gap-1 rounded-full border py-1 pl-2 pr-1" style={{ background: `${ACCENT}0d`, color: ACCENT, borderColor: `${ACCENT}33` }}>
                    {email}{email === profile?.email.toLowerCase() && <span className="ml-1 text-[10px] text-muted-foreground">(criador)</span>}
                    {g.type === "coletiva" && email !== profile?.email.toLowerCase() && (
                      <button onClick={() => removeAssignee(email)} className="ml-1 rounded-full p-0.5 hover:bg-destructive/20"><X className="h-3 w-3" /></button>
                    )}
                  </Badge>
                ))}
              </div>
              {g.type === "coletiva" ? (
                <div className="flex gap-2">
                  <Input
                    placeholder="email@loft.com.br"
                    value={assigneeInput}
                    onChange={(e) => setAssigneeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addAssignee();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addAssignee}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border/60 bg-slate-50 px-3 py-2 text-xs text-muted-foreground">
                  Em metas individuais, o único responsável é o criador. Mude o tipo para <b>Coletiva</b> para adicionar mais pessoas.
                </p>
              )}
            </div>
          </div>
        </Section>
        )}

        {stepKey === "kpi" && kind === "numerica" && (
          <Section icon={<Hash className="h-4 w-4" />} title="Indicador e valores" desc="Defina o KPI que traduz o sucesso da meta." required>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label className="mb-1.5 block">Indicador / KPI *</Label>
                <Input value={g.kpi} onChange={(e) => set("kpi", e.target.value)} placeholder="Ex: NPS, receita mensal, tempo médio de resposta" />
              </div>
              <div>
                <Label className="mb-1.5 block">Valor inicial</Label>
                <Input type="number" value={g.startValue} onChange={(e) => set("startValue", Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="mb-1.5 block">Valor atual</Label>
                <Input type="number" value={g.currentValue} onChange={(e) => set("currentValue", Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="mb-1.5 block">Valor alvo *</Label>
                <Input type="number" value={g.targetValue} onChange={(e) => set("targetValue", Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="mb-1.5 block">Unidade</Label>
                <Select value={g.unit} onValueChange={(v) => set("unit", v as Goal["unit"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["%","R$","quantidade","dias","nota","outro"].map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label className="mb-1.5 block">Evidências esperadas</Label>
                <Textarea rows={2} value={g.evidence} onChange={(e) => set("evidence", e.target.value)} />
              </div>
            </div>
          </Section>
        )}

      </div>

      {/* Sticky footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white/75 px-8 py-4">
        <div className="text-xs text-muted-foreground min-w-0 truncate">
          Vinculada a: <b className="text-foreground">{goals.find((x) => x.id === g.parentGoalId)?.name || "—"}</b>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={goPrev} disabled={currentStep === 0}>
            <ArrowLeft className="mr-2 h-4 w-4" />Voltar
          </Button>
          <Button variant="outline" onClick={() => persist(isEdit ? g.status : "rascunho")}>
            <Save className="mr-2 h-4 w-4" />{isEdit ? "Salvar alterações" : "Salvar rascunho"}
          </Button>
          {!isLast ? (
            <Button style={{ background: kindAccent }} onClick={goNext}>
              Próximo<ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button style={{ background: kindAccent }} onClick={() => persist(isEdit ? g.status : "enviada")}>
              <Send className="mr-2 h-4 w-4" />{isEdit ? "Salvar e fechar" : "Enviar para aprovação"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, desc, icon, required, children }: { title: string; desc?: string; icon?: ReactNode; required?: boolean; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border-2 border-slate-300/80 bg-white/75 shadow-[0_18px_50px_-18px_rgba(15,23,42,0.35),0_2px_6px_-2px_rgba(15,23,42,0.12)] ring-1 ring-slate-900/5">
      <div className="absolute inset-y-0 left-0 w-1.5" style={{ background: ACCENT }} />
      <header className="flex items-start gap-3 border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {icon && <span style={{ color: ACCENT }}>{icon}</span>}
            <h3 className="text-sm font-bold tracking-tight">{title}</h3>
            {required && <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase" style={{ background: `${ACCENT}14`, color: ACCENT }}>obrigatório</span>}
          </div>
          {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
        </div>
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

// ============ DateField ============
// Opens the calendar when the field is clicked; allows typing dd/mm/aaaa
// in an inline input above the calendar.
function DateField({
  value,
  onChange,
  placeholder,
  compact = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  const selected = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined;
  const displayValue = selected && isValid(selected) ? format(selected, "dd/MM/yyyy") : "";

  const commitText = (raw: string) => {
    const clean = raw.replace(/[^\d/]/g, "");
    if (clean.length === 10) {
      const d = parse(clean, "dd/MM/yyyy", new Date());
      if (isValid(d)) onChange(format(d, "yyyy-MM-dd"));
    } else if (clean === "") {
      onChange("");
    }
  };

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (v) setText(displayValue); }}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            compact
              ? "inline-flex h-auto w-full items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-[11px] font-medium text-muted-foreground transition hover:border-accent/40 hover:text-accent"
              : "flex h-11 w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-4 py-2 text-left text-sm shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15",
            !displayValue && !compact && "text-muted-foreground/70",
          )}
        >
          {compact && <CalendarIcon className="h-3 w-3 shrink-0" />}
          <span className="truncate">{displayValue || placeholder || "dd/mm/aaaa"}</span>
          {!compact && <CalendarIcon className="ml-2 h-4 w-4 text-slate-400" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto rounded-2xl border border-slate-200 bg-white/80 p-0 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3">
          <Label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Digite ou selecione</Label>
          <Input
            autoFocus
            value={text}
            placeholder="dd/mm/aaaa"
            onChange={(e) => {
              setText(e.target.value);
              commitText(e.target.value);
            }}
            onKeyDown={(e) => { if (e.key === "Enter") { commitText(text); setOpen(false); } }}
          />
        </div>
        <Calendar
          mode="single"
          locale={ptBR}
          selected={selected}
          defaultMonth={selected}
          onSelect={(d) => {
            if (d) {
              onChange(format(d, "yyyy-MM-dd"));
              setText(format(d, "dd/MM/yyyy"));
              setOpen(false);
            }
          }}
          className="pointer-events-auto p-3"
          classNames={{
            day: "group/day relative aspect-square h-full w-full select-none p-0 text-center rounded-lg hover:bg-[#c35328]/10 transition-colors",
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

// ============ DescriptionField ============
// Shows a compact preview; clicking anywhere opens a large edit dialog.
function DescriptionField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  return (
    <>
      <button
        type="button"
        onClick={() => { setDraft(value); setOpen(true); }}
        className={cn(
          "group relative flex min-h-[92px] w-full items-start justify-between gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-sm shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15",
        )}
      >
        <span className={cn("whitespace-pre-wrap break-words", !value && "text-muted-foreground/70")}>
          {value || placeholder || "Clique para escrever a descrição"}
        </span>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground opacity-80 group-hover:opacity-100" style={{ color: ACCENT }}>
          <Maximize2 className="h-3 w-3" /> Expandir
        </span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-6 py-5">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <span className="grid h-8 w-8 place-items-center rounded-lg text-white" style={{ background: "var(--gradient-warm)" }}>
                <Pencil className="h-4 w-4" />
              </span>
              Descrição da meta
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs">Escreva com calma o contexto, motivação e resultado esperado. Use quebras de linha para organizar as ideias.</DialogDescription>
          </div>
          <div className="p-6">
            <Textarea
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className="min-h-[380px] resize-none text-base leading-relaxed"
            />
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{draft.length} caracteres</span>
              <span>Cmd/Ctrl + Enter para salvar</span>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-200 bg-white/75 px-6 py-4">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button style={{ background: "var(--gradient-warm)" }} onClick={() => { onChange(draft); setOpen(false); }}>
              <Check className="mr-2 h-4 w-4" />Salvar descrição
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}