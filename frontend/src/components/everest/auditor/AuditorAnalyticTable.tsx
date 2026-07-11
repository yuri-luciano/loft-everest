import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { GoalAuditResult } from "@/lib/everest/auditor/types";
import type { Goal } from "@/lib/everest/types";
import { useProfile } from "@/lib/everest/storage";
import { sortGoalsNewestFirst } from "@/lib/everest/goal-ids";
import { GoalSmartTable } from "@/components/everest/GoalSmartTable";

const PAGE_SIZE = 10;

export function AuditorAnalyticTable({
  results,
  goals,
}: {
  results: GoalAuditResult[];
  goals: Goal[];
}) {
  const profile = useProfile();
  const [division, setDivision] = useState("all");
  const [department, setDepartment] = useState("all");
  const [criticity, setCriticity] = useState("all");
  const [globalMeta, setGlobalMeta] = useState("all");
  const [smartFilter, setSmartFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const divisions = useMemo(() => [...new Set(results.map((r) => r.division))], [results]);
  const departments = useMemo(() => [...new Set(results.map((r) => r.department))], [results]);
  const globals = useMemo(() => [...new Set(results.map((r) => r.metaGlobalVinculada))], [results]);

  const goalsById = useMemo(() => new Map(goals.map((g) => [g.id, g])), [goals]);

  const filteredGoals = useMemo(() => {
    const list = results
      .filter((r) => {
        if (q && !r.goalName.toLowerCase().includes(q.toLowerCase())) return false;
        if (division !== "all" && r.division !== division) return false;
        if (department !== "all" && r.department !== department) return false;
        if (criticity !== "all" && !r.grauCriticidade.startsWith(criticity)) return false;
        if (globalMeta !== "all" && r.metaGlobalVinculada !== globalMeta) return false;
        if (smartFilter === "100" && r.smartPercent !== 100) return false;
        if (smartFilter === "low" && r.smartPercent >= 60) return false;
        if (smartFilter === "S" && r.S === "Não") return false;
        if (smartFilter === "M" && r.M === "Não") return false;
        if (smartFilter === "A" && r.A === "Não") return false;
        if (smartFilter === "R" && r.R === "Não") return false;
        if (smartFilter === "T" && r.T === "Não") return false;
        return true;
      })
      .map((r) => goalsById.get(r.goalId))
      .filter((g): g is Goal => Boolean(g));

    return sortGoalsNewestFirst(list);
  }, [results, goalsById, q, division, department, criticity, globalMeta, smartFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredGoals.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [q, division, department, criticity, globalMeta, smartFilter]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedGoals = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredGoals.slice(start, start + PAGE_SIZE);
  }, [filteredGoals, page]);

  if (!results.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border/60 bg-white/72 p-12 text-center text-sm text-muted-foreground">
        Nenhum resultado de auditoria. As metas são analisadas automaticamente ao serem criadas ou editadas.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-white/28 bg-white/80 p-4 md:grid-cols-3 lg:grid-cols-6">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar meta..." className="pl-9" />
        </div>
        <Select value={division} onValueChange={setDivision}>
          <SelectTrigger><SelectValue placeholder="Divisão" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas divisões</SelectItem>
            {divisions.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger><SelectValue placeholder="Departamento" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos departamentos</SelectItem>
            {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={criticity} onValueChange={setCriticity}>
          <SelectTrigger><SelectValue placeholder="Criticidade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas criticidades</SelectItem>
            <SelectItem value="Baixa">Baixa</SelectItem>
            <SelectItem value="Média">Média</SelectItem>
            <SelectItem value="Alta">Alta</SelectItem>
          </SelectContent>
        </Select>
        <Select value={globalMeta} onValueChange={setGlobalMeta}>
          <SelectTrigger><SelectValue placeholder="Meta global" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas metas globais</SelectItem>
            {globals.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={smartFilter} onValueChange={setSmartFilter}>
          <SelectTrigger><SelectValue placeholder="Pilar SMART" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos pilares</SelectItem>
            <SelectItem value="100">100% SMART</SelectItem>
            <SelectItem value="low">Abaixo de 60%</SelectItem>
            <SelectItem value="S">S = Não</SelectItem>
            <SelectItem value="M">M = Não</SelectItem>
            <SelectItem value="A">A = Não</SelectItem>
            <SelectItem value="R">R = Não</SelectItem>
            <SelectItem value="T">T = Não</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <GoalSmartTable
        goals={paginatedGoals}
        hideKpiArea
        currentUserEmail={profile?.email}
        emptyMessage="Nenhuma meta corresponde aos filtros."
      />

      {filteredGoals.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/28 bg-white/80 px-4 py-3 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          <p className="text-xs text-muted-foreground">
            Mostrando {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredGoals.length)} de{" "}
            {filteredGoals.length} meta(s)
          </p>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              className="border-accent/30 text-accent hover:bg-accent/10"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Anterior
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                size="sm"
                variant={p === page ? "default" : "outline"}
                className={
                  p === page
                    ? "min-w-9 border-accent bg-accent text-white hover:bg-accent/90"
                    : "min-w-9 border-accent/30 text-accent hover:bg-accent/10"
                }
                onClick={() => setPage(p)}
              >
                {p}
              </Button>
            ))}
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              className="border-accent/30 text-accent hover:bg-accent/10"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Próxima
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
