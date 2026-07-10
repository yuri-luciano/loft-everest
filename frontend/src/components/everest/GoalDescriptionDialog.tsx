import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { updateGoal } from "@/lib/everest/storage";
import type { Goal } from "@/lib/everest/types";
import { Check, FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const DIALOG_SHELL =
  "flex max-h-[92vh] w-[min(96vw,56rem)] max-w-none flex-col gap-0 overflow-hidden !rounded-[2rem] border border-accent/25 p-0 shadow-[0_30px_80px_-20px_rgba(195,83,40,0.4)] sm:max-w-4xl sm:!rounded-[2rem]";

const TEXT_PANEL =
  "rounded-2xl border-2 border-accent/45 bg-gradient-to-br from-orange-50/40 via-white to-amber-50/30 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]";

export function GoalDescriptionDialog({
  open,
  onOpenChange,
  goalName,
  description,
  goalId,
  readOnly = true,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goalName: string;
  description?: string;
  /** When provided with readOnly=false, enables save via updateGoal. */
  goalId?: string;
  readOnly?: boolean;
}) {
  const text = description?.trim() || "";
  const [draft, setDraft] = useState(description || "");

  useEffect(() => {
    if (open) setDraft(description || "");
  }, [open, description]);

  const save = () => {
    if (readOnly || !goalId) {
      onOpenChange(false);
      return;
    }
    updateGoal(goalId, { description: draft });
    toast.success("Descrição atualizada");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={DIALOG_SHELL}>
        <div className="relative shrink-0 overflow-hidden border-b border-accent/15 bg-gradient-to-br from-white via-orange-50/50 to-amber-50/60 px-8 pb-6 pt-8">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-40 blur-3xl"
            style={{ background: "var(--gradient-warm)" }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
            style={{ background: "var(--gradient-primary)" }}
          />
          <DialogHeader className="relative space-y-3 text-left">
            <div className="flex items-center gap-3">
              <div
                className="grid h-11 w-11 place-items-center rounded-2xl text-white shadow-md"
                style={{ background: "var(--gradient-warm)" }}
              >
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-accent">
                  <Sparkles className="h-3 w-3" />
                  Descrição da meta
                </div>
                <DialogTitle className="mt-1 text-xl font-black leading-snug tracking-tight text-balance">
                  {goalName}
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="text-sm text-muted-foreground">
              {readOnly
                ? "Leia o contexto completo da meta com conforto."
                : "Edite o contexto, motivação e resultado esperado com espaço de sobra."}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-8 py-6">
          {readOnly ? (
            <div className={TEXT_PANEL}>
              <p className="whitespace-pre-wrap text-base leading-relaxed text-foreground/90">
                {text || "Sem descrição cadastrada."}
              </p>
            </div>
          ) : (
            <Textarea
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Contexto, motivação e resultado esperado."
              className={cn(
                "min-h-[min(52vh,420px)] resize-none rounded-2xl border-2 border-accent/45 bg-white/75 p-5 text-base leading-relaxed shadow-sm backdrop-blur-xl",
                "focus-visible:border-accent focus-visible:ring-accent/25",
              )}
            />
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-accent/15 bg-white/75 px-8 py-4 backdrop-blur-xl">
          <p className="text-xs text-muted-foreground">
            {readOnly ? "Somente leitura" : `${draft.length} caracteres`}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-full" onClick={() => onOpenChange(false)}>
              {readOnly ? "Fechar" : "Cancelar"}
            </Button>
            {!readOnly && (
              <Button
                className="rounded-full text-white"
                style={{ background: "var(--gradient-warm)" }}
                onClick={save}
              >
                <Check className="mr-2 h-4 w-4" />
                Salvar descrição
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Convenience wrapper when you already have a Goal object. */
export function GoalDescriptionDialogForGoal({
  open,
  onOpenChange,
  goal,
  readOnly = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal;
  readOnly?: boolean;
}) {
  return (
    <GoalDescriptionDialog
      open={open}
      onOpenChange={onOpenChange}
      goalName={goal.name}
      description={goal.description}
      goalId={goal.id}
      readOnly={readOnly}
    />
  );
}
