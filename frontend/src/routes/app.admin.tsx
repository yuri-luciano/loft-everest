import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import {
  useGoals,
  updateGoal,
  deleteGoal,
  exportData,
  clearAllData,
  useProfile,
  addApproval,
  newId,
} from "@/lib/everest/storage";
import { analyzeSmartGoal, calculateProgress, calculateRisk } from "@/lib/everest/smart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Download,
  Trash2,
  CheckCircle2,
  XCircle,
  Undo2,
  Sparkles,
  Shield,
  Users,
  Target,
  AlertTriangle,
  ListFilter,
  Search as SearchIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { Goal, GoalStatus } from "@/lib/everest/types";

export const Route = createFileRoute("/app/admin")({
  component: Admin,
});

type ColumnDef = {
  key: string;
  label: string;
  width?: string;
  accessor: (g: Goal, ctx: Ctx) => string; // for filtering (empty string = "—")
  render?: (g: Goal, ctx: Ctx) => ReactNode;
};

type Ctx = { goals: Goal[]; parentName: (id?: string) => string };

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("pt-BR") : "");
const fmtDateTime = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "";

function ColumnHeaderFilter({
  label,
  values,
  active,
  onChange,
}: {
  label: string;
  values: string[];
  active: string[] | null; // null = no filter (all)
  onChange: (next: string[] | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<Set<string>>(new Set(active ?? values));

  const distinct = useMemo(() => {
    const set = Array.from(new Set(values.map((v) => (v === "" ? "—" : v)))).sort((a, b) =>
      a.localeCompare(b, "pt-BR", { sensitivity: "base" }),
    );
    return set;
  }, [values]);

  const filtered = distinct.filter((v) => !search || v.toLowerCase().includes(search.toLowerCase()));
  const isFiltered = active !== null;

  const openChange = (o: boolean) => {
    if (o) {
      setPending(new Set(active ?? distinct));
      setSearch("");
    }
    setOpen(o);
  };

  const toggle = (v: string) => {
    const next = new Set(pending);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setPending(next);
  };

  const apply = () => {
    // if all selected -> clear filter
    if (pending.size === distinct.length) onChange(null);
    else onChange(Array.from(pending));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={`group flex w-full items-center justify-between gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-primary/10 ${
            isFiltered ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <span className="truncate">{label}</span>
          <ListFilter
            className={`h-3.5 w-3.5 shrink-0 transition ${
              isFiltered ? "text-primary" : "text-muted-foreground/60 group-hover:text-primary"
            }`}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-0">
        <div className="border-b border-border/60 p-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Filtrar {label}
          </div>
          <div className="relative">
            <SearchIcon className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar..."
              className="h-8 pl-8 text-sm"
            />
          </div>
          <div className="mt-2 flex justify-between text-xs">
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() => setPending(new Set(distinct))}
            >
              Selecionar tudo
            </button>
            <button
              type="button"
              className="font-medium text-muted-foreground hover:underline"
              onClick={() => setPending(new Set())}
            >
              Limpar tudo
            </button>
          </div>
        </div>
        <div className="max-h-64 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-muted-foreground">Sem opções</div>
          ) : (
            filtered.map((v) => (
              <label
                key={v}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-primary/10"
              >
                <Checkbox checked={pending.has(v)} onCheckedChange={() => toggle(v)} />
                <span className="truncate">{v}</span>
              </label>
            ))
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-border/60 bg-secondary/40 p-2">
          <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button size="sm" style={{ background: "var(--gradient-primary)" }} onClick={apply}>
            Aplicar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Admin() {
  const profile = useProfile();
  const goals = useGoals();

  const parentName = (id?: string) => {
    if (!id) return "";
    return goals.find((x) => x.id === id)?.name || "";
  };
  const ctx: Ctx = { goals, parentName };

  const columns: ColumnDef[] = useMemo(
    () => [
      {
        key: "name",
        label: "Meta",
        width: "min-w-[220px]",
        accessor: (g) => g.name,
        render: (g) => (
          <Link to="/app/goals/$id" params={{ id: g.id }} className="font-medium hover:text-primary">
            {g.name}
          </Link>
        ),
      },
      { key: "description", label: "Descrição", accessor: (g) => g.description, render: (g) => (
        <span className="line-clamp-2 max-w-[260px] text-xs text-muted-foreground">{g.description || "—"}</span>
      ) },
      {
        key: "owner",
        label: "Responsável",
        accessor: (g) => g.ownerName,
        render: (g) => (
          <div className="text-sm">
            {g.ownerName}
            <div className="text-xs text-muted-foreground">{g.ownerEmail}</div>
          </div>
        ),
      },
      { key: "area", label: "Área", accessor: (g) => g.area },
      { key: "team", label: "Time", accessor: (g) => g.team },
      { key: "manager", label: "Gestor", accessor: (g) => g.manager },
      { key: "cycle", label: "Ciclo", accessor: (g) => g.cycle },
      {
        key: "type",
        label: "Tipo",
        accessor: (g) => g.type,
        render: (g) => <Badge variant="outline">{g.type}</Badge>,
      },
      { key: "category", label: "Categoria", accessor: (g) => g.category },
      {
        key: "goalKind",
        label: "Formato",
        accessor: (g) => g.goalKind ?? "numerica",
      },
      {
        key: "parent",
        label: "Meta global",
        accessor: (g, c) => c.parentName(g.parentGoalId),
        render: (g, c) => {
          const n = c.parentName(g.parentGoalId);
          return n ? <span className="text-xs">{n}</span> : <span className="text-xs text-muted-foreground">—</span>;
        },
      },
      {
        key: "assignees",
        label: "Atribuídos",
        accessor: (g) => (g.assignees && g.assignees.length ? g.assignees.join(", ") : ""),
        render: (g) =>
          g.assignees && g.assignees.length ? (
            <div className="flex flex-wrap gap-1">
              {g.assignees.map((a) => (
                <Badge key={a} variant="outline" className="text-[10px]">
                  {a}
                </Badge>
              ))}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      { key: "kpi", label: "KPI", accessor: (g) => g.kpi },
      { key: "startValue", label: "Valor inicial", accessor: (g) => String(g.startValue ?? "") },
      { key: "currentValue", label: "Valor atual", accessor: (g) => String(g.currentValue ?? "") },
      { key: "targetValue", label: "Valor alvo", accessor: (g) => String(g.targetValue ?? "") },
      { key: "unit", label: "Unidade", accessor: (g) => g.unit },
      { key: "weight", label: "Peso", accessor: (g) => String(g.weight ?? "") },
      { key: "confidence", label: "Confiança", accessor: (g) => g.confidence },
      {
        key: "status",
        label: "Status",
        accessor: (g) => g.status,
        render: (g) => <Badge>{g.status}</Badge>,
      },
      {
        key: "progress",
        label: "Progresso",
        accessor: (g) => `${calculateProgress(g)}%`,
        render: (g) => `${calculateProgress(g)}%`,
      },
      {
        key: "smart",
        label: "SMART",
        accessor: (g) => String(g.smart?.score ?? ""),
        render: (g) => <Badge variant="outline">{g.smart?.score ?? "—"}</Badge>,
      },
      {
        key: "risk",
        label: "Risco",
        accessor: (g) => calculateRisk(g),
        render: (g) => {
          const r = calculateRisk(g);
          return <Badge variant={r === "alto" ? "destructive" : r === "medio" ? "outline" : "secondary"}>{r}</Badge>;
        },
      },
      {
        key: "deadline",
        label: "Prazo",
        accessor: (g) => fmtDate(g.deadline),
        render: (g) => <span className="text-xs">{fmtDate(g.deadline) || "—"}</span>,
      },
      {
        key: "tasks",
        label: "Tarefas",
        accessor: (g) => (g.tasks?.length ? String(g.tasks.length) : "0"),
        render: (g) => {
          const t = g.tasks || [];
          const done = t.filter((x) => x.status === "concluido").length;
          return t.length ? (
            <span className="text-xs">
              {done}/{t.length}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          );
        },
      },
      {
        key: "evidence",
        label: "Evidência",
        accessor: (g) => g.evidence,
        render: (g) => (
          <span className="line-clamp-1 max-w-[200px] text-xs text-muted-foreground">{g.evidence || "—"}</span>
        ),
      },
      {
        key: "notes",
        label: "Notas",
        accessor: (g) => g.notes,
        render: (g) => <span className="line-clamp-1 max-w-[200px] text-xs text-muted-foreground">{g.notes || "—"}</span>,
      },
      {
        key: "createdAt",
        label: "Criado em",
        accessor: (g) => fmtDate(g.createdAt),
        render: (g) => <span className="text-xs text-muted-foreground">{fmtDateTime(g.createdAt)}</span>,
      },
      {
        key: "updatedAt",
        label: "Atualizado",
        accessor: (g) => fmtDate(g.updatedAt),
        render: (g) => <span className="text-xs text-muted-foreground">{fmtDateTime(g.updatedAt)}</span>,
      },
    ],
    [],
  );

  const [filters, setFilters] = useState<Record<string, string[] | null>>({});
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return goals.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q.toLowerCase())) return false;
      for (const c of columns) {
        const sel = filters[c.key];
        if (!sel) continue;
        const val = c.accessor(g, ctx) || "";
        const display = val === "" ? "—" : val;
        if (!sel.includes(display)) return false;
      }
      return true;
    });
  }, [goals, filters, columns, ctx, q]);

  const users = new Set(goals.map((g) => g.ownerEmail)).size;
  const total = goals.length;
  const avgSmart = total ? Math.round(goals.reduce((s, g) => s + (g.smart?.score ?? 0), 0) / total) : 0;
  const excellent = goals.filter((g) => (g.smart?.score ?? 0) >= 90).length;
  const good = goals.filter((g) => {
    const s = g.smart?.score ?? 0;
    return s >= 75 && s < 90;
  }).length;
  const medium = goals.filter((g) => {
    const s = g.smart?.score ?? 0;
    return s >= 50 && s < 75;
  }).length;
  const weak = goals.filter((g) => (g.smart?.score ?? 0) < 50).length;
  const pending = goals.filter((g) => g.status === "enviada").length;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const download = () => {
    const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `everest-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const approve = (g: Goal, action: "aprovada" | "reprovada" | "devolvida") => {
    let comment = "";
    if (action !== "aprovada") {
      comment = prompt(`Comentário para ${action}:`) || "";
      if (!comment) {
        toast.error("Comentário obrigatório");
        return;
      }
    }
    const newStatus: GoalStatus = action === "aprovada" ? "aprovada" : action === "reprovada" ? "reprovada" : "devolvida";
    addApproval({
      id: newId("apv"),
      goalId: g.id,
      approver: profile?.email || "admin",
      action,
      comment,
      fromStatus: g.status,
      toStatus: newStatus,
      createdAt: new Date().toISOString(),
    });
    updateGoal(g.id, { status: newStatus });
    toast.success(`Meta ${action}`);
  };

  const activeFilterCount = Object.values(filters).filter((v) => v !== null).length;

  return (
    <div>
      <PageHeader
        title="Administração"
        subtitle="Visão consolidada de todas as metas cadastradas neste navegador."
        actions={
          <>
            <Button variant="outline" onClick={download}>
              <Download className="mr-2 h-4 w-4" />
              Exportar JSON
            </Button>
            <Button
              variant="ghost"
              className="text-destructive"
              onClick={() => {
                if (confirm("Limpar TODOS os dados locais?")) {
                  clearAllData();
                  toast.success("Base limpa");
                }
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Limpar dados
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Total de metas" value={total} icon={<Target className="h-5 w-5" />} />
        <StatCard label="Usuários" value={users} icon={<Users className="h-5 w-5" />} accent="warm" />
        <StatCard label="Score SMART médio" value={avgSmart} icon={<Sparkles className="h-5 w-5" />} accent="primary" />
        <StatCard label="Aguardando aprovação" value={pending} icon={<Shield className="h-5 w-5" />} accent="warm" />
        <StatCard label="% Excelentes" value={`${pct(excellent)}%`} accent="primary" />
        <StatCard label="% Boas" value={`${pct(good)}%`} accent="primary" />
        <StatCard label="% Médias" value={`${pct(medium)}%`} accent="warm" />
        <StatCard label="% Fracas" value={`${pct(weak)}%`} accent="danger" icon={<AlertTriangle className="h-5 w-5" />} />
      </div>

      {/* Diagnostic card with gradient effects */}
      <div className="group relative mt-6 overflow-hidden rounded-2xl border border-white/40 bg-white/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:shadow-[var(--shadow-glow)]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{ background: "var(--gradient-primary)" }}
        />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-30 blur-2xl transition group-hover:opacity-60"
          style={{ background: "var(--gradient-primary)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-16 h-40 w-40 rounded-full opacity-25 blur-2xl"
          style={{ background: "var(--gradient-warm)" }}
        />
        <div className="relative">
          <div className="mb-3 flex items-center gap-2">
            <div
              className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-md"
              style={{ background: "var(--gradient-primary)" }}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <h3 className="text-lg font-black tracking-tight">Diagnóstico da base</h3>
          </div>
          <ul className="grid gap-2 text-sm md:grid-cols-2">
            <li>
              Metas mal escritas (SMART {"<"} 50): <b>{weak}</b>
            </li>
            <li>
              Sem mensuração (sem KPI): <b>{goals.filter((g) => !g.kpi).length}</b>
            </li>
            <li>
              Sem prazo: <b>{goals.filter((g) => !g.deadline).length}</b>
            </li>
            <li>
              Sem vínculo estratégico:{" "}
              <b>{goals.filter((g) => !g.parentGoalId && g.type !== "organizacional").length}</b>
            </li>
            <li>
              Vencidas:{" "}
              <b>
                {goals.filter((g) => g.deadline && new Date(g.deadline) < new Date() && g.status !== "concluida").length}
              </b>
            </li>
            <li>
              Em risco alto: <b>{goals.filter((g) => calculateRisk(g) === "alto").length}</b>
            </li>
          </ul>
        </div>
      </div>

      {/* Search & filter summary */}
      <div className="group relative mt-6 overflow-hidden rounded-2xl border border-white/40 bg-white/85 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{ background: "var(--gradient-warm)" }}
        />
        <div className="relative flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome da meta..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            {filtered.length} de {total} meta(s)
            {activeFilterCount > 0 && (
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                {activeFilterCount} filtro(s) na tabela
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setFilters({})}>
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="group relative mt-6 overflow-hidden rounded-2xl border border-white/40 bg-white/90 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1"
          style={{ background: "var(--gradient-primary)" }}
        />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/40">
                {columns.map((c) => {
                  const values = goals.map((g) => c.accessor(g, ctx) || "");
                  return (
                    <TableHead key={c.key} className={c.width}>
                      <ColumnHeaderFilter
                        label={c.label}
                        values={values}
                        active={filters[c.key] ?? null}
                        onChange={(next) => setFilters((f) => ({ ...f, [c.key]: next }))}
                      />
                    </TableHead>
                  );
                })}
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} className="py-10 text-center text-sm text-muted-foreground">
                    Nenhuma meta encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((g) => (
                  <TableRow key={g.id} className="hover:bg-primary/5">
                    {columns.map((c) => (
                      <TableCell key={c.key} className={c.width}>
                        {c.render ? c.render(g, ctx) : c.accessor(g, ctx) || <span className="text-xs text-muted-foreground">—</span>}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Reanalisar SMART"
                          onClick={() => {
                            updateGoal(g.id, { smart: analyzeSmartGoal(g) });
                            toast.success("Reanalisado");
                          }}
                        >
                          <Sparkles className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-primary"
                          title="Aprovar"
                          onClick={() => approve(g, "aprovada")}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-accent"
                          title="Devolver"
                          onClick={() => approve(g, "devolvida")}
                        >
                          <Undo2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          title="Reprovar"
                          onClick={() => approve(g, "reprovada")}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          title="Excluir"
                          onClick={() => {
                            if (confirm("Excluir meta?")) deleteGoal(g.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}