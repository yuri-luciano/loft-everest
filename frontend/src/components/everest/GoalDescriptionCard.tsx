import { useState } from "react";
import { GoalDescriptionDialogForGoal } from "@/components/everest/GoalDescriptionDialog";
import type { Goal } from "@/lib/everest/types";
import { cn } from "@/lib/utils";
import { FileText, Pencil } from "lucide-react";

export function GoalDescriptionCard({
  goal,
  readOnly = false,
  className,
}: {
  goal: Goal;
  readOnly?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const text = goal.description?.trim() || "";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-accent">
        <FileText className="h-3.5 w-3.5" />
        Descrição
        <span className="font-normal normal-case tracking-normal text-muted-foreground">
          · clique para {readOnly ? "ler" : "ler ou editar"}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "goal-clickable group relative flex w-full overflow-hidden rounded-2xl border-y border-r border-transparent bg-gradient-to-br from-white via-white to-orange-50/40",
          "p-3.5 text-left shadow-[0_10px_28px_-12px_rgba(15,23,42,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(195,83,40,0.35)]",
        )}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-accent to-amber-300" />
        <div className="flex min-w-0 flex-1 items-center gap-3 pl-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
            <FileText className="h-4 w-4" />
          </div>
          <p className="min-w-0 flex-1 truncate text-sm font-normal text-foreground">
            {text || "Sem descrição — clique para adicionar"}
          </p>
          {!readOnly && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/20 bg-accent/5 px-2 py-0.5 text-[10px] font-semibold text-accent opacity-70 transition group-hover:opacity-100">
              <Pencil className="h-3 w-3" />
              Editar
            </span>
          )}
        </div>
      </button>

      <GoalDescriptionDialogForGoal
        open={open}
        onOpenChange={setOpen}
        goal={goal}
        readOnly={readOnly}
      />
    </div>
  );
}
