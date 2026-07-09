import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { usePDIs, useGoals, useProfile, addPDI, updatePDI, deletePDI, newId, useFeedbacks } from "@/lib/everest/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { PDI } from "@/lib/everest/types";
import { calculateRisk } from "@/lib/everest/smart";

export const Route = createFileRoute("/app/pdi")({
  component: PDIPage,
});

function PDIPage() {
  const profile = useProfile();
  const pdis = usePDIs().filter((p) => p.ownerEmail === profile?.email);
  const goals = useGoals().filter((g) => g.ownerEmail === profile?.email);
  const feedbacks = useFeedbacks().filter((f) => f.to === profile?.email);
  const [form, setForm] = useState({ competency: "", objective: "", action: "", goalId: "none", deadline: "", evidence: "", notes: "" });

  const submit = () => {
    if (!profile) return;
    if (!form.competency) { toast.error("Informe a competência"); return; }
    addPDI({
      id: newId("pdi"),
      ownerEmail: profile.email,
      competency: form.competency,
      objective: form.objective,
      action: form.action,
      goalId: form.goalId === "none" ? undefined : form.goalId,
      deadline: form.deadline,
      status: "planejado",
      evidence: form.evidence,
      notes: form.notes,
      createdAt: new Date().toISOString(),
    });
    toast.success("PDI criado");
    setForm({ competency: "", objective: "", action: "", goalId: "none", deadline: "", evidence: "", notes: "" });
  };

  const suggestions: string[] = [];
  if (goals.some((g) => calculateRisk(g) === "alto")) suggestions.push("Você tem metas em risco → PDI de execução/priorização");
  if (feedbacks.some((f) => f.type === "melhoria")) suggestions.push("Feedbacks de melhoria recebidos → PDI focado nesses pontos");
  if (goals.some((g) => (g.smart?.score ?? 100) < 60)) suggestions.push("Score SMART baixo → PDI em planejamento e clareza de metas");

  return (
    <div>
      <PageHeader title="Plano de Desenvolvimento Individual" subtitle="Cresça de forma intencional." />
      {suggestions.length > 0 && (
        <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <div className="flex items-center gap-2 font-semibold text-primary"><Sparkles className="h-4 w-4" /> Sugestões inteligentes</div>
          <ul className="mt-2 list-disc pl-5 text-sm">{suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="border-border/60 shadow-[var(--shadow-soft)]">
          <CardContent className="space-y-4 p-6">
            <h3 className="font-bold">Novo PDI</h3>
            <div><Label>Competência</Label><Input value={form.competency} onChange={(e) => setForm({ ...form, competency: e.target.value })} /></div>
            <div><Label>Objetivo</Label><Input value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} /></div>
            <div><Label>Ação recomendada</Label><Textarea rows={3} value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} /></div>
            <div>
              <Label>Meta relacionada</Label>
              <Select value={form.goalId} onValueChange={(v) => setForm({ ...form, goalId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhuma</SelectItem>
                  {goals.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Prazo</Label><Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>
            <div><Label>Evidência</Label><Input value={form.evidence} onChange={(e) => setForm({ ...form, evidence: e.target.value })} /></div>
            <div><Label>Comentários</Label><Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <Button className="w-full" style={{ background: "var(--gradient-primary)" }} onClick={submit}>Criar PDI</Button>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {pdis.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/60 p-12 text-center text-sm text-muted-foreground">Nenhum PDI criado ainda.</div>
          ) : pdis.map((p) => (
            <div key={p.id} className="rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-soft)]">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <div className="min-w-0">
                  <div className="truncate font-bold">{p.competency}</div>
                  <div className="text-xs text-muted-foreground">{p.objective}</div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Select value={p.status} onValueChange={(v) => updatePDI(p.id, { status: v as PDI["status"] })}>
                    <SelectTrigger className="h-8 w-36"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planejado">Planejado</SelectItem>
                      <SelectItem value="em_andamento">Em andamento</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => { if (confirm("Excluir PDI?")) deletePDI(p.id); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              {p.action && <p className="mt-2 text-sm">{p.action}</p>}
              {p.deadline && <Badge variant="outline" className="mt-2">Prazo: {new Date(p.deadline).toLocaleDateString("pt-BR")}</Badge>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}