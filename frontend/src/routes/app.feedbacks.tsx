import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { useFeedbacks, useGoals, useProfile, addFeedback, newId } from "@/lib/everest/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { FeedbackType, Feedback } from "@/lib/everest/types";

export const Route = createFileRoute("/app/feedbacks")({
  component: Feedbacks,
});

function Feedbacks() {
  const profile = useProfile();
  const feedbacks = useFeedbacks();
  const goals = useGoals();
  const [form, setForm] = useState({ to: "", type: "positivo" as FeedbackType, message: "", goalId: "none" });

  const submit = () => {
    if (!profile) return;
    if (!form.to || !form.message) { toast.error("Preencha destinatário e mensagem"); return; }
    addFeedback({
      id: newId("fb"),
      goalId: form.goalId === "none" ? undefined : form.goalId,
      from: profile.email,
      to: form.to.trim().toLowerCase(),
      type: form.type,
      message: form.message,
      createdAt: new Date().toISOString(),
    });
    toast.success("Feedback enviado");
    setForm({ ...form, to: "", message: "" });
  };

  const received = feedbacks.filter((f) => f.to === profile?.email);
  const sent = feedbacks.filter((f) => f.from === profile?.email);

  return (
    <div>
      <PageHeader title="Feedbacks" subtitle="Reconheça, oriente e ajude a crescer." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="border-border/60 shadow-[var(--shadow-soft)]">
          <CardContent className="space-y-4 p-6">
            <h3 className="font-bold">Novo feedback</h3>
            <div><Label>Para (e-mail)</Label><Input type="email" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} /></div>
            <div>
              <Label>Tipo</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as FeedbackType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="positivo">Positivo</SelectItem>
                  <SelectItem value="orientacao">Orientação</SelectItem>
                  <SelectItem value="melhoria">Melhoria</SelectItem>
                  <SelectItem value="reconhecimento">Reconhecimento</SelectItem>
                  <SelectItem value="risco">Alerta de risco</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Meta relacionada</Label>
              <Select value={form.goalId} onValueChange={(v) => setForm({ ...form, goalId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem meta específica</SelectItem>
                  {goals.map((g) => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Mensagem</Label><Textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
            <Button className="w-full" style={{ background: "var(--gradient-warm)" }} onClick={submit}>Enviar</Button>
          </CardContent>
        </Card>

        <Tabs defaultValue="received">
          <TabsList>
            <TabsTrigger value="received">Recebidos ({received.length})</TabsTrigger>
            <TabsTrigger value="sent">Enviados ({sent.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="received"><FeedbackList list={received} /></TabsContent>
          <TabsContent value="sent"><FeedbackList list={sent} /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function FeedbackList({ list }: { list: Feedback[] }) {
  if (list.length === 0) return <p className="p-6 text-sm text-muted-foreground">Nada por aqui.</p>;
  return (
    <ul className="space-y-3">
      {list.map((f) => (
        <li key={f.id} className="rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">{f.type}</Badge>
            <span>De: {f.from}</span><span>·</span><span>Para: {f.to}</span>
            <span className="ml-auto">{new Date(f.createdAt).toLocaleString("pt-BR")}</span>
          </div>
          <p className="mt-2 text-sm">{f.message}</p>
        </li>
      ))}
    </ul>
  );
}