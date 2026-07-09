import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { useGoals, useProfile, deleteGoal } from "@/lib/everest/storage";
import { calculateProgress, calculateRisk } from "@/lib/everest/smart";
import { saveGoalWithAudit } from "@/lib/everest/smart-ai";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Sparkles, Trash2, Copy, Search } from "lucide-react";
import { toast } from "sonner";
import type { Goal } from "@/lib/everest/types";
import { NewGoalDialog } from "@/components/everest/NewGoalDialog";

export const Route = createFileRoute("/app/goals")({
  component: GoalsList,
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

function GoalsList() {
  const profile = useProfile();
  const goals = useGoals();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const mine = useMemo(() => goals.filter((g) => g.ownerEmail === profile?.email), [goals, profile]);

  const filtered = mine.filter((g) => {
    if (q && !g.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (status !== "all" && g.status !== status) return false;
    if (type !== "all" && g.type !== type) return false;
    return true;
  });

  const duplicate = async (g: Goal) => {
    const copy: Goal = {
      ...g,
      id: "",
      name: `${g.name} (cópia)`,
      status: "rascunho",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveGoalWithAudit(copy);
    toast.success("Meta duplicada e analisada pela IA");
  };

  return (
    <div>
      <NewGoalDialog
        existing={editingGoal ?? undefined}
        open={!!editingGoal}
        onOpenChange={(open) => { if (!open) setEditingGoal(null); }}
      />

      <PageHeader
        title="Minhas metas"
        subtitle="Filtre, analise e evolua suas metas do ciclo."
        actions={
          <NewGoalDialog>
            <Button className="rounded-full" style={{ background: "var(--gradient-warm)" }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Nova meta
            </Button>
          </NewGoalDialog>
        }
      />

      <div className="mb-6 grid gap-3 rounded-2xl border border-border/60 bg-card p-4 md:grid-cols-[1fr_180px_180px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar meta..." className="pl-9" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos status</SelectItem>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue placeholder="Tipo" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos tipos</SelectItem>
            <SelectItem value="individual">Individual</SelectItem>
            <SelectItem value="coletiva">Coletiva</SelectItem>
            <SelectItem value="organizacional">Organizacional</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 bg-card p-12 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white" style={{ background: "var(--gradient-primary)" }}>
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold">Nenhuma meta ainda</h3>
          <p className="mt-1 text-sm text-muted-foreground">Comece a sua escalada criando a primeira meta.</p>
          <NewGoalDialog>
            <Button className="mt-4 rounded-full" style={{ background: "var(--gradient-warm)" }}>Criar meta</Button>
          </NewGoalDialog>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((g) => {
            const progress = calculateProgress(g);
            const risk = calculateRisk(g);
            return (
              <div
                key={g.id}
                role="button"
                tabIndex={0}
                onClick={() => setEditingGoal(g)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setEditingGoal(g); } }}
                className="group cursor-pointer rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--shadow-glow)]"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <div className="truncate font-bold">{g.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{g.kpi || "Sem KPI"}</div>
                  </div>
                  <Badge variant={risk === "alto" ? "destructive" : risk === "medio" ? "outline" : "secondary"}>{risk}</Badge>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Progresso</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <Badge variant="outline">{STATUS_LABELS[g.status]}</Badge>
                  <Badge variant="outline">{g.type}</Badge>
                  <Badge variant="outline" className="text-primary">SMART {g.smart?.score ?? "?"}</Badge>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  <Button size="sm" variant="ghost" onClick={() => void duplicate(g)}><Copy className="mr-1 h-3.5 w-3.5" />Duplicar</Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => { if (confirm("Excluir meta?")) { deleteGoal(g.id); toast.success("Excluída"); } }}>
                    <Trash2 className="mr-1 h-3.5 w-3.5" />Excluir
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}