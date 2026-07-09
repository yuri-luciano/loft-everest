import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe2, Save, Sparkles, ListChecks, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { newId, useProfile } from "@/lib/everest/storage";
import { saveGoalWithAudit } from "@/lib/everest/smart-ai";
import { createDefaultTasks, MIN_GOAL_TASKS, TASK_LABELS, validateGoalTasks } from "@/lib/everest/tasks";
import type { Goal, GoalTask, TaskStatus } from "@/lib/everest/types";

export function GlobalGoalDialog({ children, existing }: { children: ReactNode; existing?: Goal }) {
  const profile = useProfile();
  const [open, setOpen] = useState(false);

  const [g, setG] = useState<Goal>(() =>
    existing
      ? { ...existing, tasks: existing.tasks?.length ? existing.tasks : createDefaultTasks() }
      : {
      id: "",
      name: "",
      description: "",
      ownerEmail: profile?.email || "admin",
      ownerName: profile?.fullName || "Admin",
      area: "Organização",
      team: "",
      manager: profile?.fullName || "",
      cycle: profile?.cycle || "",
      type: "organizacional",
      category: "receita",
      kpi: "",
      startValue: 0,
      currentValue: 0,
      targetValue: 0,
      unit: "%",
      deadline: "",
      weight: 3,
      confidence: "alta",
      status: "aprovada",
      evidence: "",
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      goalKind: "numerica",
      tasks: createDefaultTasks(),
    },
  );

  const set = <K extends keyof Goal>(k: K, v: Goal[K]) => setG((s) => ({ ...s, [k]: v }));

  const addTask = () => {
    const t: GoalTask = { id: newId("task"), title: "Nova task", status: "nao_iniciado", createdAt: new Date().toISOString() };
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

  const save = async () => {
    if (!g.name.trim()) { toast.error("Dê um nome à meta global"); return; }
    if (!g.cycle.trim()) { toast.error("Informe o ciclo"); return; }
    const taskErr = validateGoalTasks(g.tasks);
    if (taskErr) { toast.error(taskErr); return; }
    const draft = { ...g, type: "organizacional" as const, updatedAt: new Date().toISOString() };
    await saveGoalWithAudit(draft);
    toast.success(existing ? "Meta global atualizada" : "Meta global criada");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <div className="relative overflow-hidden border-b border-border/60 bg-gradient-to-br from-white via-white to-primary/5 px-8 pb-6 pt-8">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-25 blur-3xl" style={{ background: "var(--gradient-primary)" }} />
          <div className="relative flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-lg ring-1 ring-white/50" style={{ background: "var(--gradient-primary)" }}>
              <Globe2 className="h-7 w-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                Admin · Meta organizacional
              </div>
              <DialogHeader className="mt-2 space-y-1 text-left">
                <DialogTitle className="text-3xl font-black tracking-tight">
                  {existing ? "Editar meta global" : "Nova meta global"}
                </DialogTitle>
                <DialogDescription className="text-sm">
                  Metas globais definem a direção estratégica. Times conectam suas metas a elas.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto bg-secondary/30 px-8 py-6">
          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-[var(--shadow-soft)]">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label className="mb-1.5 block">Nome da meta global *</Label>
                <Input value={g.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex: Crescer receita 30% em 2026" />
              </div>
              <div className="md:col-span-2">
                <Label className="mb-1.5 block">Descrição estratégica</Label>
                <Textarea rows={3} value={g.description} onChange={(e) => set("description", e.target.value)} placeholder="Por que essa meta importa para a organização?" />
              </div>
              <div>
                <Label className="mb-1.5 block">Ciclo *</Label>
                <Input value={g.cycle} onChange={(e) => set("cycle", e.target.value)} placeholder="Ex: 2026" />
              </div>
              <div>
                <Label className="mb-1.5 block">Prazo</Label>
                <Input type="date" value={g.deadline} onChange={(e) => set("deadline", e.target.value)} />
              </div>
              <div>
                <Label className="mb-1.5 block">Categoria</Label>
                <Select value={g.category} onValueChange={(v) => set("category", v as Goal["category"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["receita","eficiencia","qualidade","produto","cliente","pessoas","operacoes","tecnologia","outro"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block">Área / dono</Label>
                <Input value={g.area} onChange={(e) => set("area", e.target.value)} placeholder="Ex: C-Level, Comercial" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-[var(--shadow-soft)]">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-bold">KPI (opcional)</h4>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label className="mb-1.5 block">Indicador</Label>
                <Input value={g.kpi} onChange={(e) => set("kpi", e.target.value)} placeholder="Ex: Receita anual" />
              </div>
              <div>
                <Label className="mb-1.5 block">Valor inicial</Label>
                <Input type="number" value={g.startValue} onChange={(e) => set("startValue", Number(e.target.value) || 0)} />
              </div>
              <div>
                <Label className="mb-1.5 block">Valor alvo</Label>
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
            </div>
          </div>

          <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-[var(--shadow-soft)]">
            <div className="mb-3 flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-bold">Tasks da meta *</h4>
              <span className="text-xs text-muted-foreground">Mínimo de {MIN_GOAL_TASKS} entregas.</span>
            </div>
            <div className="space-y-2">
              {(g.tasks || []).map((t) => (
                <div key={t.id} className="grid grid-cols-1 items-center gap-2 rounded-xl border border-border/60 bg-secondary/20 p-3 md:grid-cols-[1fr_180px_auto]">
                  <Input value={t.title} onChange={(e) => updateTask(t.id, { title: e.target.value })} placeholder="Título da task" />
                  <Select value={t.status} onValueChange={(v) => updateTask(t.id, { status: v as TaskStatus })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.keys(TASK_LABELS) as TaskStatus[]).map((s) => (
                        <SelectItem key={s} value={s}>{TASK_LABELS[s]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeTask(t.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" className="w-full border-dashed" onClick={addTask}>
                <Plus className="mr-2 h-4 w-4" />Adicionar task
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border/60 bg-white/95 px-8 py-4 backdrop-blur">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button style={{ background: "var(--gradient-primary)" }} onClick={save}>
            <Save className="mr-2 h-4 w-4" />{existing ? "Salvar alterações" : "Criar meta global"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}