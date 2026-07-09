import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, Search } from "lucide-react";
import type { GoalAuditResult } from "@/lib/everest/auditor/types";
import { cn } from "@/lib/utils";

function SmartBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold",
        ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600",
      )}
      title={label}
    >
      {label}
    </span>
  );
}

function criticityTone(c: string) {
  if (c.startsWith("Baixa")) return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (c.startsWith("Média")) return "border-amber-300 bg-amber-50 text-amber-700";
  return "border-rose-300 bg-rose-50 text-rose-700";
}

export function AuditorAnalyticTable({ results }: { results: GoalAuditResult[] }) {
  const [division, setDivision] = useState("all");
  const [department, setDepartment] = useState("all");
  const [criticity, setCriticity] = useState("all");
  const [globalMeta, setGlobalMeta] = useState("all");
  const [smartFilter, setSmartFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const divisions = useMemo(() => [...new Set(results.map((r) => r.division))], [results]);
  const departments = useMemo(() => [...new Set(results.map((r) => r.department))], [results]);
  const globals = useMemo(() => [...new Set(results.map((r) => r.metaGlobalVinculada))], [results]);

  const filtered = useMemo(() => {
    return results.filter((r) => {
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
    });
  }, [results, q, division, department, criticity, globalMeta, smartFilter]);

  if (!results.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border/60 bg-white/80 p-12 text-center text-sm text-muted-foreground">
        Nenhum resultado de auditoria. Clique em &quot;Executar auditoria&quot; para analisar as metas.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-white/60 bg-white/90 p-4 md:grid-cols-3 lg:grid-cols-6">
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

      <div className="space-y-2">
        {filtered.map((r) => (
          <Collapsible
            key={r.goalId}
            open={openId === r.goalId}
            onOpenChange={(o) => setOpenId(o ? r.goalId : null)}
          >
            <div className="rounded-2xl border border-white/60 bg-white/90 shadow-[var(--shadow-soft)]">
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="flex w-full flex-wrap items-center gap-3 p-4 text-left transition hover:bg-accent/5"
                >
                  <ChevronDown
                    className={cn("h-4 w-4 shrink-0 text-accent transition", openId === r.goalId && "rotate-180")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{r.goalName}</span>
                      <Badge variant="outline" className="text-[10px]">
                        • {r.taskCount} ações
                      </Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {r.area} · {r.role}
                    </div>
                  </div>
                  <div className="text-lg font-black text-accent">{r.smartPercent}%</div>
                  <div className="flex gap-1">
                    <SmartBadge ok={r.S === "Sim"} label="S" />
                    <SmartBadge ok={r.M === "Sim"} label="M" />
                    <SmartBadge ok={r.A === "Sim"} label="A" />
                    <SmartBadge ok={r.R === "Sim"} label="R" />
                    <SmartBadge ok={r.T === "Sim"} label="T" />
                  </div>
                  <Badge variant="outline" className={criticityTone(r.grauCriticidade)}>
                    {r.grauCriticidade.split(" ")[0]}
                  </Badge>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="space-y-3 border-t border-border/60 bg-orange-50/30 px-4 py-4 text-sm">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Nexo causal</div>
                    <p className="mt-1">
                      <b>Meta global:</b> {r.metaGlobalVinculada} · <b>Impacto:</b> {r.tipoImpacto}
                    </p>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Diagnóstico</div>
                    <p className="mt-1 text-muted-foreground">{r.diagnostico}</p>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-accent">Sugestão de melhoria</div>
                    <p className="mt-1">{r.sugestaoMelhoria}</p>
                  </div>
                  <div className="text-xs text-muted-foreground italic">{r.insightExecutivo}</div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-8 text-center text-sm text-muted-foreground">Nenhuma meta corresponde aos filtros.</div>
      )}
    </div>
  );
}
