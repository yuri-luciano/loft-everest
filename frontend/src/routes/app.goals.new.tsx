import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { newId, useGoals, useProfile } from "@/lib/everest/storage";
import { saveGoalWithAudit } from "@/lib/everest/smart-ai";
import { createDefaultTasks, MIN_GOAL_TASKS, TASK_LABELS, validateGoalTasks } from "@/lib/everest/tasks";
import type { Goal, GoalTask, TaskStatus } from "@/lib/everest/types";
import { Save, Send, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/goals/new")({
  component: NewGoal,
});

function NewGoal() {
  const profile = useProfile();
  const goals = useGoals();
  const navigate = useNavigate();

  const [g, setG] = useState<Goal>(() => ({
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
    unit: "%",
    deadline: "",
    weight: 1,
    confidence: "media",
    status: "rascunho",
    evidence: "",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tasks: createDefaultTasks(),
  }));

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

  const persist = async (status: Goal["status"]) => {
    if (!g.name) { toast.error("Dê um nome à meta"); return; }
    const taskErr = validateGoalTasks(g.tasks);
    if (taskErr) { toast.error(taskErr); return; }
    const email = g.ownerEmail.trim().toLowerCase();
    const finalOwner = email === profile?.email.toLowerCase() ? profile.email : email;
    const finalName = email === profile?.email.toLowerCase() ? profile.fullName : (g.ownerName || email);
    const withStatus: Goal = { ...g, status, ownerEmail: finalOwner, ownerName: finalName, updatedAt: new Date().toISOString() };
    const saved = await saveGoalWithAudit(withStatus);
    toast.success(status === "enviada" ? "Enviada para aprovação" : "Salva");
    navigate({ to: "/app/goals/$id", params: { id: saved.id } });
  };

  return (
    <div>
      <PageHeader title="Nova meta" subtitle="Cadastre uma nova meta do seu ciclo." />

      <Card className="border-border/60 shadow-[var(--shadow-soft)]">
        <CardContent className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label className="mb-1.5 block">Nome da meta *</Label>
            <Input value={g.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex: Aumentar NPS em 15 pontos no H1" />
          </div>
          <div className="md:col-span-2">
            <Label className="mb-1.5 block">Descrição detalhada</Label>
            <Textarea rows={3} value={g.description} onChange={(e) => set("description", e.target.value)} />
          </div>

          <Field label="E-mail do responsável" value={g.ownerEmail} onChange={(v) => set("ownerEmail", v)} type="email" />
          <Field label="Nome do responsável" value={g.ownerName} onChange={(v) => set("ownerName", v)} />
          <Field label="Área" value={g.area} onChange={(v) => set("area", v)} />
          <Field label="Time" value={g.team} onChange={(v) => set("team", v)} />
          <Field label="Gestor" value={g.manager} onChange={(v) => set("manager", v)} />
          <Field label="Ciclo" value={g.cycle} onChange={(v) => set("cycle", v)} />

          <div>
            <Label className="mb-1.5 block">Tipo</Label>
            <Select value={g.type} onValueChange={(v) => set("type", v as Goal["type"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="individual">Individual</SelectItem>
                <SelectItem value="coletiva">Coletiva</SelectItem>
                <SelectItem value="organizacional">Organizacional</SelectItem>
              </SelectContent>
            </Select>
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
            <Label className="mb-1.5 block">Meta pai / estratégica</Label>
            <Select value={g.parentGoalId || "none"} onValueChange={(v) => set("parentGoalId", v === "none" ? undefined : v)}>
              <SelectTrigger><SelectValue placeholder="Nenhuma" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                {goals.filter((x) => x.id !== g.id).map((x) => <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Field label="Indicador / KPI" value={g.kpi} onChange={(v) => set("kpi", v)} />

          <Field label="Valor inicial" value={String(g.startValue)} onChange={(v) => set("startValue", Number(v) || 0)} type="number" />
          <Field label="Valor atual" value={String(g.currentValue)} onChange={(v) => set("currentValue", Number(v) || 0)} type="number" />
          <Field label="Valor alvo" value={String(g.targetValue)} onChange={(v) => set("targetValue", Number(v) || 0)} type="number" />
          <div>
            <Label className="mb-1.5 block">Unidade</Label>
            <Select value={g.unit} onValueChange={(v) => set("unit", v as Goal["unit"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {["%","R$","quantidade","dias","nota","outro"].map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Field label="Prazo final" value={g.deadline} onChange={(v) => set("deadline", v)} type="date" />
          <Field label="Peso" value={String(g.weight)} onChange={(v) => set("weight", Number(v) || 1)} type="number" />
          <div>
            <Label className="mb-1.5 block">Confiança</Label>
            <Select value={g.confidence} onValueChange={(v) => set("confidence", v as Goal["confidence"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="media">Média</SelectItem>
                <SelectItem value="baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-2">
            <Label className="mb-1.5 block">Evidências esperadas</Label>
            <Textarea rows={2} value={g.evidence} onChange={(e) => set("evidence", e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <Label className="mb-1.5 block">Comentários adicionais</Label>
            <Textarea rows={2} value={g.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>

          <div className="md:col-span-2 rounded-xl border border-border/60 bg-secondary/20 p-4">
            <Label className="mb-3 block">Tasks da meta * (mínimo {MIN_GOAL_TASKS})</Label>
            <div className="space-y-2">
              {(g.tasks || []).map((t) => (
                <div key={t.id} className="grid grid-cols-1 items-center gap-2 md:grid-cols-[1fr_180px_auto]">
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

          <div className="md:col-span-2 flex flex-wrap justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => persist("rascunho")}><Save className="mr-2 h-4 w-4" />Salvar rascunho</Button>
            <Button style={{ background: "var(--gradient-warm)" }} onClick={() => persist("enviada")}><Send className="mr-2 h-4 w-4" />Enviar para aprovação</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}