import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { useGoals, deleteGoal } from "@/lib/everest/storage";
import { globalGoalSortIndex } from "@/lib/everest/global-goals";
import { calculateProgress } from "@/lib/everest/smart";
import { GlobalGoalDialog } from "@/components/everest/GlobalGoalDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Globe2, PlusCircle, Pencil, Trash2, Target, Users, Search } from "lucide-react";
import { toast } from "sonner";
import type { Goal } from "@/lib/everest/types";

export const Route = createFileRoute("/app/globals")({
  component: Globals,
});

function Globals() {
  const goals = useGoals();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Goal | null>(null);

  const globals = useMemo(
    () =>
      goals
        .filter((g) => g.type === "organizacional")
        .sort((a, b) => globalGoalSortIndex(a) - globalGoalSortIndex(b)),
    [goals],
  );
  const filtered = globals.filter((g) => !q || g.name.toLowerCase().includes(q.toLowerCase()));

  const totalLinked = goals.filter((g) => g.parentGoalId).length;
  const avgProgress = globals.length
    ? Math.round(globals.reduce((s, g) => {
        const children = goals.filter((x) => x.parentGoalId === g.id);
        if (children.length === 0) return s + calculateProgress(g);
        return s + Math.round(children.reduce((a, c) => a + calculateProgress(c), 0) / children.length);
      }, 0) / globals.length)
    : 0;

  return (
    <div>
      <GlobalGoalDialog
        existing={editing ?? undefined}
        open={!!editing}
        onOpenChange={(open) => { if (!open) setEditing(null); }}
      />

      <PageHeader
        title="Metas globais"
        subtitle="Direção estratégica da organização. As metas dos times conectam-se aqui."
        actions={
          <GlobalGoalDialog>
            <Button className="rounded-full" style={{ background: "var(--gradient-primary)" }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Nova meta global
            </Button>
          </GlobalGoalDialog>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Metas globais" value={globals.length} icon={<Globe2 className="h-5 w-5" />} accent="primary" />
        <StatCard label="Metas conectadas" value={totalLinked} icon={<Target className="h-5 w-5" />} accent="warm" />
        <StatCard label="Progresso médio" value={`${avgProgress}%`} accent="primary" />
        <StatCard label="Sem conexões" value={globals.filter((g) => !goals.some((x) => x.parentGoalId === g.id)).length} icon={<Users className="h-5 w-5" />} accent="danger" />
      </div>

      <div className="mt-6 rounded-2xl border border-border/60 bg-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar meta global..." className="pl-9" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border/60 bg-card p-12 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg" style={{ background: "var(--gradient-primary)" }}>
            <Globe2 className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold">Nenhuma meta global ainda</h3>
          <p className="mt-1 text-sm text-muted-foreground">Comece definindo a direção estratégica da organização.</p>
          <GlobalGoalDialog>
            <Button className="mt-4 rounded-full" style={{ background: "var(--gradient-primary)" }}>Criar meta global</Button>
          </GlobalGoalDialog>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {filtered.map((g) => {
            const children = goals.filter((x) => x.parentGoalId === g.id);
            const progress = children.length
              ? Math.round(children.reduce((a, c) => a + calculateProgress(c), 0) / children.length)
              : calculateProgress(g);
            return (
              <div
                key={g.id}
                role="button"
                tabIndex={0}
                onClick={() => setEditing(g)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setEditing(g);
                  }
                }}
                style={{ cursor: "pointer" }}
                className="goal-clickable group relative overflow-hidden rounded-2xl border border-white/40 bg-white/85 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/70 hover:shadow-[var(--shadow-glow)]"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-25 blur-2xl transition group-hover:opacity-50" style={{ background: "var(--gradient-primary)" }} />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1" style={{ background: "var(--gradient-primary)" }} />
                <div className="relative">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">{g.category} · {g.cycle}</div>
                      <code className="mt-1 inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">{g.id}</code>
                      <div className="mt-1 text-lg font-bold leading-snug text-balance">
                        {g.name}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{g.description || "Sem descrição estratégica."}</p>
                    </div>
                    <div className="flex shrink-0 gap-1" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" title="Editar" onClick={() => setEditing(g)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" title="Excluir" onClick={() => { if (confirm("Excluir meta global? As metas filhas ficarão sem vínculo.")) { deleteGoal(g.id); toast.success("Excluída"); } }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Progresso consolidado</span>
                      <span className="font-semibold">{progress}%</span>
                    </div>
                    <Progress value={progress} className="mt-1.5" />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <Badge variant="outline">{children.length} meta(s) conectada(s)</Badge>
                    {g.kpi && <Badge variant="outline">KPI: {g.kpi}</Badge>}
                    {g.deadline && <Badge variant="outline">Prazo: {new Date(g.deadline).toLocaleDateString("pt-BR")}</Badge>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}