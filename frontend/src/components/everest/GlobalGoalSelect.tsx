import { useMemo } from "react";
import { Globe2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { globalGoalSortIndex } from "@/lib/everest/global-goals";
import type { Goal } from "@/lib/everest/types";
import { cn } from "@/lib/utils";

const GLOBAL_GRADIENT = "linear-gradient(to bottom, #1db191, #14876f)";

const globalItemClass = cn(
  "relative my-1 overflow-hidden rounded-xl border border-emerald-100/90",
  "bg-gradient-to-r from-emerald-50/90 to-emerald-50/50 py-2.5 pl-3 pr-9 text-sm leading-snug text-emerald-950 transition-colors",
  "data-[state=checked]:border-emerald-400 data-[state=checked]:bg-emerald-100 data-[state=checked]:font-semibold data-[state=checked]:text-emerald-900",
  "data-[highlighted]:!border-emerald-700 data-[highlighted]:!bg-[#14876f] data-[highlighted]:!text-white",
  "focus:!border-emerald-700 focus:!bg-[#14876f] focus:!from-[#14876f] focus:!to-[#14876f] focus:!text-white",
  "data-[highlighted]:[&_svg]:!text-white data-[state=checked]:data-[highlighted]:!text-white",
);

export function GlobalGoalSelect({
  goals,
  value,
  onValueChange,
  placeholder = "Escolha a meta global",
  className,
}: {
  goals: Goal[];
  value?: string;
  onValueChange: (goalId: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const globalGoals = useMemo(
    () =>
      goals
        .filter((g) => g.type === "organizacional")
        .sort((a, b) => globalGoalSortIndex(a) - globalGoalSortIndex(b)),
    [goals],
  );

  const selected = globalGoals.find((g) => g.id === value);

  return (
    <Select value={value || ""} onValueChange={onValueChange}>
      <SelectTrigger
        className={cn(
          "relative h-auto min-h-11 overflow-hidden py-2.5",
          selected && "border-emerald-200 bg-gradient-to-r from-emerald-50/80 to-white pl-5",
          className,
        )}
      >
        {selected && (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
            style={{ background: GLOBAL_GRADIENT }}
          />
        )}
        {selected ? (
          <span className="flex min-w-0 items-center gap-2 pl-1 text-left">
            <Globe2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span className="truncate font-medium text-emerald-950">{selected.name}</span>
          </span>
        ) : (
          <SelectValue placeholder={placeholder} />
        )}
      </SelectTrigger>
      <SelectContent className="max-h-80 w-[var(--radix-select-trigger-width)] p-2">
        {globalGoals.map((goal) => (
          <SelectItem key={goal.id} value={goal.id} className={globalItemClass} textValue={goal.name}>
            <div
              className="pointer-events-none absolute inset-y-1 left-0 w-1.5 rounded-r-sm"
              style={{ background: GLOBAL_GRADIENT }}
            />
            <span className="flex min-w-0 items-start gap-2 pl-2">
              <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="min-w-0 text-pretty leading-snug">{goal.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
