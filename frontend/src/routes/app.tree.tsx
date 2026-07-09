import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/everest/PageHeader";
import { useGoals } from "@/lib/everest/storage";
import { calculateProgress } from "@/lib/everest/smart";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Goal } from "@/lib/everest/types";

export const Route = createFileRoute("/app/tree")({
  component: Tree,
});

function Tree() {
  const goals = useGoals();
  const roots = goals.filter((g) => !g.parentGoalId || g.type === "organizacional");
  const childrenOf = (id: string) => goals.filter((g) => g.parentGoalId === id);

  const renderNode = (g: Goal, depth = 0) => (
    <div key={g.id} className="mt-3">
      <Link
        to="/app/goals/$id"
        params={{ id: g.id }}
        className="block rounded-2xl border border-border/60 bg-card p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5"
        style={{ marginLeft: depth * 24 }}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <div className="min-w-0">
            <div className="truncate font-bold">{g.name}</div>
            <div className="text-xs text-muted-foreground">{g.ownerName} · {g.type}</div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Badge variant="outline">SMART {g.smart?.score ?? "?"}</Badge>
            <Badge>{g.status}</Badge>
          </div>
        </div>
        <Progress value={calculateProgress(g)} className="mt-3 h-1.5" />
      </Link>
      {childrenOf(g.id).map((c) => renderNode(c, depth + 1))}
    </div>
  );

  return (
    <div>
      <PageHeader title="Árvore de metas" subtitle="Visão hierárquica das metas organizacionais, coletivas e individuais." />
      {roots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/60 p-12 text-center text-sm text-muted-foreground">
          Nenhuma meta cadastrada ainda.
        </div>
      ) : (
        roots.map((r) => renderNode(r))
      )}
    </div>
  );
}