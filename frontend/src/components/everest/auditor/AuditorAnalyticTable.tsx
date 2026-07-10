import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import type { GoalAuditResult } from "@/lib/everest/auditor/types";
import type { Goal } from "@/lib/everest/types";
import { useProfile } from "@/lib/everest/storage";
import { GoalSmartTable } from "@/components/everest/GoalSmartTable";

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

  const divisions = useMemo(() => [...new Set(results.map((r) => r.division))], [results]);
  const departments = useMemo(() => [...new Set(results.map((r) => r.department))], [results]);
  const globals = useMemo(() => [...new Set(results.map((r) => r.metaGlobalVinculada))], [results]);

  const goalsById = useMemo(() => new Map(goals.map((g) => [g.id, g])), [goals]);

  const filteredGoals = useMemo(() => {
    return results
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
  }, [results, goalsById, q, division, department, criticity, globalMeta, smartFilter]);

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
        goals={filteredGoals}
        currentUserEmail={profile?.email}
        emptyMessage="Nenhuma meta corresponde aos filtros."
      />
    </div>
  );
}
