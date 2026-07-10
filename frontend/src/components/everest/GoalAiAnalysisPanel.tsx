import { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import type { Goal } from "@/lib/everest/types";
import { getSmartGaps, SmartGapsPanel } from "@/components/everest/SmartGapsPanel";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

export function GoalAiAnalysisPanel({
  goal,
  className,
  defaultOpen = false,
}: {
  goal: Goal;
  className?: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const smart = goal.smart;

  return (
    <Collapsible open={open} onOpenChange={setOpen} className={className}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="goal-clickable group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-white/35 bg-gradient-to-br from-white via-white to-[#f8f0f2] p-3.5 text-left shadow-[0_10px_28px_-12px_rgba(107,30,46,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(107,30,46,0.4)]"
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
            style={{ background: "linear-gradient(to bottom, #A84A5A, #6B1E2E)" }}
          />
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#6B1E2E]/10 text-[#6B1E2E]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">
              Análise AI
            </div>
            <div className="text-sm font-semibold text-foreground">
              {open ? "Recolher Análise AI" : "Abrir Análise AI"}
            </div>
          </div>
          <ChevronDown
            className={cn("h-4 w-4 shrink-0 text-[#6B1E2E] transition", open && "rotate-180")}
          />
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-3">
        {!smart ? (
          <p className="rounded-2xl border border-white/35 bg-white/80 p-4 text-sm text-muted-foreground shadow-sm">
            Análise SMART ainda não disponível. Salve ou edite a meta para gerar a auditoria automática.
          </p>
        ) : (
          <AiAnalysisBody goal={goal} smart={smart} />
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

function AiAnalysisBody({
  goal,
  smart,
}: {
  goal: Goal;
  smart: NonNullable<Goal["smart"]>;
}) {
  const score = smart.score ?? null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/35 bg-gradient-to-br from-white via-white to-[#f8f0f2] p-4 shadow-[0_10px_28px_-12px_rgba(107,30,46,0.35)]">
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
        style={{ background: "linear-gradient(to bottom, #A84A5A, #6B1E2E)" }}
      />
      <div className="space-y-3 pl-2">
        {smart.linkedGlobalGoal && smart.linkedGlobalGoal !== "Nenhuma" && (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">Nexo causal</div>
            <p className="mt-1 font-normal text-sm">
              <b>Meta global:</b> {smart.linkedGlobalGoal}
              {smart.impactType && smart.impactType !== "Nenhum" && (
                <>
                  {" "}
                  · <b>Impacto:</b> {smart.impactType}
                </>
              )}
            </p>
          </div>
        )}
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">Diagnóstico</div>
          <p className="mt-1 font-normal text-sm text-muted-foreground">{smart.diagnosis}</p>
        </div>
        {score !== 100 && <SmartGapsPanel gaps={getSmartGaps(goal)} />}
        {(smart.rewritten && !smart.rewritten.startsWith("Não se aplica")) ||
        (smart.suggestions.length > 0 && score !== 100) ? (
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">
              Sugestão de melhoria
            </div>
            <p className="mt-2 rounded-lg border border-[#6B1E2E]/30 bg-white/72 p-3 font-normal italic text-sm text-muted-foreground shadow-sm">
              {smart.rewritten && !smart.rewritten.startsWith("Não se aplica")
                ? smart.rewritten
                : smart.suggestions.join(" ")}
            </p>
          </div>
        ) : null}
        {score === 100 && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 font-normal text-sm text-emerald-800">
            Meta aderente à metodologia SMART (100%). Priorize execução e monitoramento.
          </p>
        )}
        {smart.executiveInsight && (
          <div className="text-xs font-normal italic text-muted-foreground">{smart.executiveInsight}</div>
        )}
      </div>
    </div>
  );
}
