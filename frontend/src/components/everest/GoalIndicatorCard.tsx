import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateGoal } from "@/lib/everest/storage";
import type { Goal } from "@/lib/everest/types";
import { cn } from "@/lib/utils";
import { Hash } from "lucide-react";
import { toast } from "sonner";

const UNITS: Goal["unit"][] = ["%", "R$", "quantidade", "dias", "nota", "outro"];

function patchGoal(goal: Goal, patch: Partial<Goal>) {
  const changed = Object.entries(patch).some(
    ([key, value]) => goal[key as keyof Goal] !== value,
  );
  if (!changed) return;
  updateGoal(goal.id, patch);
  toast.success("Indicador atualizado");
}

export function GoalIndicatorCard({
  goal,
  readOnly = false,
  className,
}: {
  goal: Goal;
  readOnly?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-accent">
        <Hash className="h-3.5 w-3.5" />
        Indicador e valor
        {!readOnly && (
          <span className="font-normal normal-case tracking-normal text-muted-foreground">
            · edite os campos abaixo
          </span>
        )}
      </div>

      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-white/35 bg-gradient-to-br from-white via-white to-orange-50/40",
          "p-3.5 shadow-[0_8px_24px_-14px_rgba(15,23,42,0.35)]",
        )}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-amber-300" />
        <div className="grid gap-3 pl-2 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Indicador / KPI
            </Label>
            {readOnly ? (
              <p className="text-sm">{goal.kpi || "—"}</p>
            ) : (
              <Input
                key={goal.kpi}
                defaultValue={goal.kpi}
                onBlur={(e) => patchGoal(goal, { kpi: e.target.value })}
                placeholder="Ex: NPS, receita mensal, tempo médio de resposta"
                className="h-9"
              />
            )}
          </div>

          <div>
            <Label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Valor inicial
            </Label>
            {readOnly ? (
              <p className="text-sm">{goal.startValue}</p>
            ) : (
              <Input
                key={`start-${goal.startValue}`}
                type="number"
                defaultValue={goal.startValue}
                onBlur={(e) => patchGoal(goal, { startValue: Number(e.target.value) || 0 })}
                className="h-9"
              />
            )}
          </div>

          <div>
            <Label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Valor atual
            </Label>
            {readOnly ? (
              <p className="text-sm">{goal.currentValue}</p>
            ) : (
              <Input
                key={`current-${goal.currentValue}`}
                type="number"
                defaultValue={goal.currentValue}
                onBlur={(e) => patchGoal(goal, { currentValue: Number(e.target.value) || 0 })}
                className="h-9"
              />
            )}
          </div>

          <div>
            <Label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Valor alvo
            </Label>
            {readOnly ? (
              <p className="text-sm">{goal.targetValue}</p>
            ) : (
              <Input
                key={`target-${goal.targetValue}`}
                type="number"
                defaultValue={goal.targetValue}
                onBlur={(e) => patchGoal(goal, { targetValue: Number(e.target.value) || 0 })}
                className="h-9"
              />
            )}
          </div>

          <div>
            <Label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Unidade
            </Label>
            {readOnly ? (
              <p className="text-sm">{goal.unit}</p>
            ) : (
              <Select value={goal.unit} onValueChange={(v) => patchGoal(goal, { unit: v as Goal["unit"] })}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNITS.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
