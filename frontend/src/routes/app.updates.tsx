import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/everest/PageHeader";
import { useGoals, useUpdates } from "@/lib/everest/storage";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/updates")({
  component: Updates,
});

function Updates() {
  const goals = useGoals();
  const updates = useUpdates();

  return (
    <div>
      <PageHeader title="Atualizações" subtitle="Timeline de todos os avanços registrados." />
      {updates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 p-12 text-center text-sm text-muted-foreground">
          Nenhuma atualização registrada.
        </div>
      ) : (
        <ol className="relative space-y-4 border-l-2 border-primary/20 pl-6">
          {updates.map((u) => {
            const g = goals.find((x) => x.id === u.goalId);
            return (
              <li key={u.id} className="relative">
                <span className="absolute -left-[31px] top-3 h-3 w-3 rounded-full bg-primary shadow-[var(--shadow-glow)]" />
                <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-soft)]">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <Link to="/app/goals/$id" params={{ id: u.goalId }} className="min-w-0 truncate font-semibold hover:text-primary">
                      {g?.name || "Meta removida"}
                    </Link>
                    <Badge variant="outline" className="shrink-0">{u.percent}%</Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {new Date(u.createdAt).toLocaleString("pt-BR")} · {u.authorEmail}
                  </div>
                  {u.comment && <p className="mt-2 text-sm">{u.comment}</p>}
                  {u.nextStep && <p className="mt-1 text-xs text-muted-foreground">Próximo: {u.nextStep}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}