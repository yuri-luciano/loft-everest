import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { updateGoal } from "@/lib/everest/storage";
import {
  canOwnerChangeGoalStatus,
  GOAL_STATUS_LABELS,
  OWNER_CHANGEABLE_GOAL_STATUSES,
  goalStatusLabel,
} from "@/lib/everest/goal-status";
import type { Goal, GoalStatus } from "@/lib/everest/types";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { toast } from "sonner";

function formatGoalDeadline(deadline?: string) {
  if (!deadline) return "Sem prazo";
  return new Date(deadline).toLocaleDateString("pt-BR");
}

function MetaDivider() {
  return (
    <span className="select-none text-muted-foreground/30" aria-hidden="true">
      |
    </span>
  );
}

function GoalStatusControl({
  goal,
  editable,
}: {
  goal: Pick<Goal, "id" | "status">;
  editable: boolean;
}) {
  const label = goalStatusLabel(goal.status);

  if (!editable) {
    return (
      <Badge variant="outline" className="text-[10px]">
        {label}
      </Badge>
    );
  }

  const changeStatus = (status: GoalStatus) => {
    if (status === goal.status) return;
    updateGoal(goal.id, { status });
    toast.success("Status atualizado");
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <Badge
            variant="outline"
            className="cursor-pointer text-[10px] transition hover:border-accent/40 hover:bg-accent/5"
          >
            {label}
          </Badge>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-56 rounded-2xl border border-border/60 p-2 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Status da meta
        </div>
        <div className="space-y-1">
          {OWNER_CHANGEABLE_GOAL_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => changeStatus(status)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition hover:bg-secondary/60",
                goal.status === status ? "border-accent/40 bg-accent/5" : "border-transparent",
              )}
            >
              <Badge variant="outline" className="text-[10px]">
                {GOAL_STATUS_LABELS[status]}
              </Badge>
              {goal.status === status && <Check className="h-3.5 w-3.5 text-accent" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function GoalCardMetaRow({
  goal,
  className,
  isOwner = false,
}: {
  goal: Pick<Goal, "id" | "deadline" | "status" | "type">;
  className?: string;
  isOwner?: boolean;
}) {
  const editable = canOwnerChangeGoalStatus(goal, isOwner);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground/75",
        className,
      )}
      onClick={(e) => editable && e.stopPropagation()}
      onPointerDown={(e) => editable && e.stopPropagation()}
      onKeyDown={(e) => editable && e.stopPropagation()}
    >
      <GoalStatusControl goal={goal} editable={editable} />
      <MetaDivider />
      <span>Prazo: {formatGoalDeadline(goal.deadline)}</span>
      <MetaDivider />
      <span className="font-mono tracking-wide">
        <span className="font-medium uppercase">ID:</span> {goal.id}
      </span>
    </div>
  );
}
