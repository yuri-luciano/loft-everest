import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useGoals } from "@/lib/everest/storage";
import { getGeminiAuditorStatus } from "@/lib/everest/auditor/analyze-goal.server";
import { smartAnalysisToAuditResult } from "@/lib/everest/auditor/audit-to-smart";
import {
  aggregateByDepartment,
  aggregateByDivision,
  buildDashboardMetrics,
} from "@/lib/everest/auditor/aggregations";
import { useAuditSession } from "@/lib/everest/auditor/storage";
import type { GoalAuditResult } from "@/lib/everest/auditor/types";
import { AuditorDashboard } from "@/components/everest/auditor/AuditorDashboard";
import { AuditorDivisionTable, AuditorDepartmentTable } from "@/components/everest/auditor/AuditorSummaryTables";
import { AuditorAnalyticTable } from "@/components/everest/auditor/AuditorAnalyticTable";
import { BrainCircuit, Clock } from "lucide-react";

export const Route = createFileRoute("/app/auditor")({
  component: AuditorPage,
});

function formatAuditDate(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AuditorPage() {
  const goals = useGoals();
  const auditSession = useAuditSession();
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; model: string } | null>(null);

  useEffect(() => {
    void getGeminiAuditorStatus().then(setGeminiStatus);
  }, []);

  const auditableGoals = useMemo(
    () => goals.filter((g) => g.type !== "organizacional"),
    [goals],
  );

  const auditableIds = useMemo(() => new Set(auditableGoals.map((g) => g.id)), [auditableGoals]);

  const results = useMemo(() => {
    const sessionResults = auditSession?.results ?? [];
    const byGoalId = new Map<string, GoalAuditResult>();

    for (const goal of auditableGoals) {
      const fromSession = sessionResults.find((r) => r.goalId === goal.id);
      if (fromSession) {
        byGoalId.set(goal.id, fromSession);
        continue;
      }
      const fromSmart = smartAnalysisToAuditResult(goal);
      if (fromSmart) byGoalId.set(goal.id, fromSmart);
    }

    return Array.from(byGoalId.values());
  }, [auditSession, auditableGoals]);

  const metrics = useMemo(() => buildDashboardMetrics(results), [results]);
  const byDivision = useMemo(() => aggregateByDivision(results), [results]);
  const byDepartment = useMemo(() => aggregateByDepartment(results), [results]);

  const lastUpdatedAt = auditSession?.completedAt ?? null;

  return (
    <div>
      <PageHeader
        title="Auditor de Metas"
        subtitle="Auditor Estratégico de Metas SMART com IA generativa (Gemini)."
      />

      <div className="mb-6 rounded-2xl border border-white/50 bg-white/85 p-5 shadow-[var(--shadow-soft)] backdrop-blur">
        <div className="flex items-start gap-4">
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-md"
            style={{ background: "var(--gradient-warm)" }}
          >
            <BrainCircuit className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {geminiStatus && (
                <Badge
                  variant="outline"
                  className={
                    geminiStatus.configured
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                      : "border-amber-500/40 bg-amber-500/10 text-amber-700"
                  }
                >
                  {geminiStatus.configured
                    ? `Gemini ativo · ${geminiStatus.model}`
                    : "Modo offline · motor de regras"}
                </Badge>
              )}
              {lastUpdatedAt && (
                <Badge variant="outline" className="gap-1 border-border/60 text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Última análise: {formatAuditDate(lastUpdatedAt)}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              A auditoria é executada automaticamente sempre que uma meta é criada ou editada. Os indicadores desta
              página e das demais áreas do sistema são atualizados na hora, sem necessidade de ação manual.
              {geminiStatus?.configured ? (
                <> As análises usam o modelo <strong>{geminiStatus.model}</strong>.</>
              ) : (
                <>
                  {" "}Configure <code className="rounded bg-secondary px-1 text-xs">GEMINI_API_KEY</code> em{" "}
                  <code className="rounded bg-secondary px-1 text-xs">backend/.env</code> para ativar o Gemini.
                </>
              )}
            </p>
            <p className="mt-2 text-xs text-muted-foreground/90">
              As análises são realizadas por inteligência artificial e podem conter imprecisões ou erros. Em caso de
              dúvida, consulte diretamente as metas registradas no sistema.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {results.length} meta(s) auditada(s) · {auditableIds.size} meta(s) elegíveis no ciclo
            </p>
          </div>
        </div>
      </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="flex h-auto w-full flex-wrap gap-1.5 rounded-2xl border border-white/50 bg-white/85 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
            {(
              [
                ["dashboard", "Dashboard"],
                ["division", "Resumo por Divisão"],
                ["department", "Resumo por Departamento"],
                ["analytic", "Tabela Analítica"],
              ] as const
            ).map(([value, label]) => (
              <TabsTrigger
                key={value}
                value={value}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-orange-50/80 hover:text-accent data-[state=active]:bg-[linear-gradient(135deg,#c35328_0%,#fd7e49_100%)] data-[state=active]:text-white data-[state=active]:shadow-md data-[state=active]:hover:text-white"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="dashboard">
            <AuditorDashboard metrics={metrics} goals={goals} />
          </TabsContent>
          <TabsContent value="division">
            <AuditorDivisionTable rows={byDivision} />
          </TabsContent>
          <TabsContent value="department">
            <AuditorDepartmentTable rows={byDepartment} />
          </TabsContent>
          <TabsContent value="analytic">
            <AuditorAnalyticTable results={results} goals={auditableGoals} />
          </TabsContent>
        </Tabs>
    </div>
  );
}
