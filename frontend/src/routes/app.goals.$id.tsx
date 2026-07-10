import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { useGoals, useUpdates, useFeedbacks, useApprovals, updateGoal, addUpdate, newId, addApproval, useProfile } from "@/lib/everest/storage";
import { calculateProgress, calculateRisk } from "@/lib/everest/smart";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, CheckCircle2, XCircle, Undo2, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Goal } from "@/lib/everest/types";
import { NewGoalDialog } from "@/components/everest/NewGoalDialog";

export const Route = createFileRoute("/app/goals/$id")({
  component: GoalDetail,
  notFoundComponent: () => <div className="p-8">Meta não encontrada.</div>,
});

function GoalDetail() {
  const { id } = Route.useParams();
  const goals = useGoals();
  const updates = useUpdates().filter((u) => u.goalId === id);
  const feedbacks = useFeedbacks().filter((f) => f.goalId === id);
  const approvals = useApprovals().filter((a) => a.goalId === id);
  const goal = goals.find((g) => g.id === id);
  const profile = useProfile();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  if (!goal) return <div className="p-8">Meta não encontrada. <Link to="/app/goals" className="text-primary">Voltar</Link></div>;

  const progress = calculateProgress(goal);
  const risk = calculateRisk(goal);
  const smart = goal.smart;
  const isOwner = Boolean(
    profile?.email && goal.ownerEmail.toLowerCase() === profile.email.toLowerCase(),
  );
  const isGlobal = goal.type === "organizacional";

  return (
    <div>
      {isOwner && !isGlobal && (
        <NewGoalDialog existing={goal} open={editing} onOpenChange={setEditing} />
      )}

      <PageHeader
        title={goal.name}
        subtitle={`${goal.kpi} · ${goal.ownerName}`}
        actions={
          isOwner && !isGlobal ? (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              <Pencil className="mr-2 h-4 w-4" /> Editar meta
            </Button>
          ) : undefined
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="text-xs uppercase text-muted-foreground">Status</div>
          <div className="mt-1 text-lg font-bold">{goal.status}</div>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="text-xs uppercase text-muted-foreground">Progresso</div>
          <div className="mt-1 text-2xl font-bold">{progress}%</div>
          <Progress value={progress} className="mt-2 h-1.5" />
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="text-xs uppercase text-muted-foreground">Score SMART</div>
          <div className="mt-1 text-2xl font-bold">{smart?.score ?? "—"}</div>
          <Badge variant="outline" className="mt-1">{smart?.classification || "não analisada"}</Badge>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-soft)]">
          <div className="text-xs uppercase text-muted-foreground">Risco</div>
          <div className="mt-1 text-2xl font-bold capitalize">{risk}</div>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Visão geral</TabsTrigger>
          <TabsTrigger value="smart">SMART</TabsTrigger>
          <TabsTrigger value="updates">Atualizações</TabsTrigger>
          <TabsTrigger value="feedbacks">Feedbacks</TabsTrigger>
          <TabsTrigger value="submetas">Submetas</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
          <TabsTrigger value="approval">Aprovação</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 md:grid-cols-2">
            <Info label="ID"><code className="rounded bg-secondary px-1.5 py-0.5 text-xs">{goal.id}</code></Info>
            <Info label="Descrição">{goal.description || "—"}</Info>
            <Info label="Área / Time">{goal.area} · {goal.team}</Info>
            <Info label="Gestor">{goal.manager}</Info>
            <Info label="Ciclo">{goal.cycle}</Info>
            <Info label="Tipo / Categoria">{goal.type} · {goal.category}</Info>
            <Info label="KPI">{goal.kpi}</Info>
            <Info label="Valores">{goal.startValue} → {goal.currentValue} / {goal.targetValue} {goal.unit}</Info>
            <Info label="Prazo">{goal.deadline ? new Date(goal.deadline).toLocaleDateString("pt-BR") : "—"}</Info>
            <Info label="Peso / Confiança">{goal.weight} · {goal.confidence}</Info>
            <Info label="Meta pai">{goals.find((x) => x.id === goal.parentGoalId)?.name || "—"}</Info>
            <Info label="Evidências">{goal.evidence || "—"}</Info>
            <Info label="Notas">{goal.notes || "—"}</Info>
          </div>
        </TabsContent>

        <TabsContent value="smart"><SmartTab goal={goal} /></TabsContent>
        <TabsContent value="updates"><UpdatesTab goal={goal} updates={updates} /></TabsContent>
        <TabsContent value="feedbacks">
          {feedbacks.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum feedback ainda.</p> : (
            <ul className="space-y-3">
              {feedbacks.map((f) => (
                <li key={f.id} className="rounded-xl border border-border/60 bg-card p-4">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>{f.from} → {f.to}</span><span>{f.type}</span></div>
                  <div className="mt-2">{f.message}</div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="submetas">
          {goals.filter((x) => x.parentGoalId === goal.id).length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem submetas.</p>
          ) : (
            <ul className="space-y-2">
              {goals.filter((x) => x.parentGoalId === goal.id).map((s) => (
                <li key={s.id}><Link className="text-primary hover:underline" to="/app/goals/$id" params={{ id: s.id }}>{s.name}</Link></li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="history">
          <ul className="space-y-2">
            <li className="text-sm">Criada em {new Date(goal.createdAt).toLocaleString("pt-BR")}</li>
            <li className="text-sm">Atualizada em {new Date(goal.updatedAt).toLocaleString("pt-BR")}</li>
            {approvals.map((a) => (
              <li key={a.id} className="text-sm">
                {new Date(a.createdAt).toLocaleString("pt-BR")} · <b>{a.action}</b> por {a.approver}: {a.comment}
              </li>
            ))}
          </ul>
        </TabsContent>
        <TabsContent value="approval">
          <ApprovalPanel goal={goal} onSend={() => { updateGoal(goal.id, { status: "enviada" }); toast.success("Enviada para aprovação"); }} />
        </TabsContent>
      </Tabs>

      <div className="mt-8">
        <Link to="/app/goals" className="text-sm text-muted-foreground hover:text-foreground">← Voltar</Link>
      </div>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm">{children}</div>
    </div>
  );
}

function SmartTab({ goal }: { goal: Goal }) {
  const s = goal.smart;
  if (!s) return (
    <div className="rounded-2xl border border-dashed border-border/60 p-8 text-center">
      <p className="text-sm text-muted-foreground">A análise SMART será gerada automaticamente ao salvar a meta.</p>
    </div>
  );
  const criteria = [
    { k: "S" as const, label: "Específico" },
    { k: "M" as const, label: "Mensurável" },
    { k: "A" as const, label: "Atingível" },
    { k: "R" as const, label: "Relevante" },
    { k: "T" as const, label: "Temporal" },
  ];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {s.source && (
          <Badge variant="outline" className="border-accent/40 text-accent">
            Fonte: {s.source === "gemini" ? "Gemini IA" : "Motor de regras"}
          </Badge>
        )}
        {s.criticity && <Badge variant="outline">{s.criticity}</Badge>}
        {s.impactType && s.impactType !== "Nenhum" && (
          <Badge variant="outline">Impacto: {s.impactType}</Badge>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-5">
        {criteria.map(({ k, label }) => {
          const verdict = s.verdicts?.[k];
          const score = s.scores[k];
          return (
            <div key={k} className="rounded-2xl border border-border/60 bg-card p-4 text-center">
              <div className="text-xs text-muted-foreground">{k} · {label}</div>
              {verdict ? (
                <div className={`mt-1 text-lg font-bold ${verdict === "Sim" ? "text-emerald-600" : "text-rose-600"}`}>
                  {verdict}
                </div>
              ) : (
                <div className="mt-1 text-2xl font-bold">{score}</div>
              )}
              <Progress value={score} className="mt-2 h-1.5" />
            </div>
          );
        })}
      </div>
      {s.linkedGlobalGoal && (
        <div className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="text-sm font-semibold">Meta global vinculada</div>
          <p className="mt-1 text-sm">{s.linkedGlobalGoal}</p>
        </div>
      )}
      <div className="rounded-2xl border border-border/60 bg-card p-5">
        <div className="text-sm font-semibold">Diagnóstico (IA)</div>
        <p className="mt-1 text-sm">{s.diagnosis}</p>
      </div>
      {s.strengths.length > 0 && (
        <div className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="text-sm font-semibold text-primary">Pontos fortes</div>
          <ul className="mt-2 list-disc pl-5 text-sm">{s.strengths.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      )}
      {s.issues.length > 0 && (
        <div className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="text-sm font-semibold text-accent">Pontos a melhorar</div>
          <ul className="mt-2 list-disc pl-5 text-sm">{s.issues.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      )}
      {s.suggestions.length > 0 && (
        <div className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="text-sm font-semibold">Sugestões</div>
          <ul className="mt-2 list-disc pl-5 text-sm">{s.suggestions.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      )}
      <div className="rounded-2xl border border-accent/30 bg-accent/5 p-5">
        <div className="text-sm font-semibold text-accent">Sugestão de melhoria (IA)</div>
        <p className="mt-1 text-sm italic">{s.rewritten}</p>
      </div>
      {s.executiveInsight && (
        <div className="rounded-2xl border border-border/60 bg-card p-5">
          <div className="text-sm font-semibold">Insight executivo</div>
          <p className="mt-1 text-sm text-muted-foreground">{s.executiveInsight}</p>
        </div>
      )}
    </div>
  );
}

function UpdatesTab({ goal, updates }: { goal: Goal; updates: ReturnType<typeof useUpdates> }) {
  const [form, setForm] = useState({
    newValue: goal.currentValue,
    comment: "",
    evidence: "",
    blockers: "",
    nextStep: "",
    confidence: goal.confidence,
  });

  const submit = () => {
    const percent = calculateProgress({ ...goal, currentValue: form.newValue });
    addUpdate({
      id: newId("upd"),
      goalId: goal.id,
      authorEmail: goal.ownerEmail,
      newValue: Number(form.newValue),
      percent,
      comment: form.comment,
      evidence: form.evidence,
      blockers: form.blockers,
      nextStep: form.nextStep,
      confidence: form.confidence as Goal["confidence"],
      createdAt: new Date().toISOString(),
    });
    updateGoal(goal.id, { currentValue: Number(form.newValue), confidence: form.confidence as Goal["confidence"], lastProgressAt: new Date().toISOString(), status: goal.status === "aprovada" ? "em_andamento" : goal.status });
    toast.success("Progresso atualizado");
    setForm({ ...form, comment: "", evidence: "", blockers: "", nextStep: "" });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-border/60 bg-card p-5 space-y-4">
        <h3 className="font-bold">Nova atualização</h3>
        <div><Label>Novo valor atual</Label><Input type="number" value={form.newValue} onChange={(e) => setForm({ ...form, newValue: Number(e.target.value) })} /></div>
        <div><Label>Comentário</Label><Textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></div>
        <div><Label>Evidência</Label><Input value={form.evidence} onChange={(e) => setForm({ ...form, evidence: e.target.value })} /></div>
        <div><Label>Bloqueios</Label><Input value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} /></div>
        <div><Label>Próximo passo</Label><Input value={form.nextStep} onChange={(e) => setForm({ ...form, nextStep: e.target.value })} /></div>
        <div>
          <Label>Confiança</Label>
          <Select value={form.confidence} onValueChange={(v) => setForm({ ...form, confidence: v as Goal["confidence"] })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="alta">Alta</SelectItem><SelectItem value="media">Média</SelectItem><SelectItem value="baixa">Baixa</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button className="w-full" style={{ background: "var(--gradient-primary)" }} onClick={submit}>Salvar atualização</Button>
      </div>
      <div>
        <h3 className="mb-3 font-bold">Histórico</h3>
        {updates.length === 0 ? <p className="text-sm text-muted-foreground">Sem atualizações.</p> : (
          <ul className="space-y-3">
            {updates.map((u) => (
              <li key={u.id} className="rounded-xl border border-border/60 bg-card p-4">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{new Date(u.createdAt).toLocaleString("pt-BR")}</span>
                  <Badge variant="outline">{u.percent}%</Badge>
                </div>
                <div className="mt-2 text-sm">{u.comment || "Sem comentário"}</div>
                {u.nextStep && <div className="mt-1 text-xs text-muted-foreground">Próximo: {u.nextStep}</div>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ApprovalPanel({ goal, onSend }: { goal: Goal; onSend: () => void }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-6">
      <p className="text-sm">Status atual: <b>{goal.status}</b></p>
      <p className="mt-2 text-sm text-muted-foreground">
        Ações de aprovação ficam disponíveis no Auditor de Metas (aba Dashboard).
      </p>
      {goal.status === "rascunho" && <Button className="mt-4" onClick={onSend}><Send className="mr-2 h-4 w-4" />Enviar para aprovação</Button>}
    </div>
  );
}