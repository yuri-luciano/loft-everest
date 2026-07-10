import type { Goal } from "@/lib/everest/types";
import { getAiConfig } from "@/lib/everest/ai-config/storage";
import { DEFAULT_AI_CONFIG } from "@/lib/everest/ai-config/defaults";
import type { SmartLetter } from "@/lib/everest/ai-config/types";
import { cn } from "@/lib/utils";

export function getSmartGapGuide(): Record<SmartLetter, { title: string; howTo: string }> {
  const config = getAiConfig();
  return config.criteria.reduce(
    (acc, c) => {
      acc[c.key] = { title: c.title.replace(/\(.*\)/, "").trim(), howTo: c.userGuide };
      return acc;
    },
    {} as Record<SmartLetter, { title: string; howTo: string }>,
  );
}

/** @deprecated Use getSmartGapGuide() for live config. */
export const SMART_GAP_GUIDE = DEFAULT_AI_CONFIG.criteria.reduce(
  (acc, c) => {
    acc[c.key] = { title: c.title.replace(/\(.*\)/, "").trim(), howTo: c.userGuide };
    return acc;
  },
  {} as Record<SmartLetter, { title: string; howTo: string }>,
);

export type SmartGap = {
  letter: "S" | "M" | "A" | "R" | "T";
  title: string;
  howTo: string;
};

export function smartLetterFails(goal: Goal, letter: "S" | "M" | "A" | "R" | "T"): boolean {
  const v = goal.smart?.verdicts?.[letter];
  if (v) return v === "Não";
  return (goal.smart?.scores?.[letter] ?? 100) < 100;
}

export function getSmartGaps(goal: Goal): SmartGap[] {
  if (!goal.smart || (goal.smart.score ?? 100) >= 100) return [];
  const guide = getSmartGapGuide();
  return (["S", "M", "A", "R", "T"] as const)
    .filter((letter) => smartLetterFails(goal, letter))
    .map((letter) => ({
      letter,
      title: guide[letter].title,
      howTo: guide[letter].howTo,
    }));
}

export function SmartGapsPanel({
  gaps,
  className,
  showTitle = true,
}: {
  gaps: SmartGap[];
  className?: string;
  showTitle?: boolean;
}) {
  if (!gaps.length) return null;

  return (
    <div className={cn(className)}>
      {showTitle && (
        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#6B1E2E]">
          O que falta para 100% SMART
        </div>
      )}
      <ul className="space-y-2">
        {gaps.map((gap) => (
          <li
            key={gap.letter}
            className="rounded-xl border border-[#6B1E2E]/25 bg-[#f8f0f2] px-3 py-2.5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[#6B1E2E]/15 text-[11px] font-black text-[#6B1E2E]">
                {gap.letter}
              </span>
              Falta ser {gap.title}
            </div>
            <p className="mt-1.5 text-xs font-normal leading-snug text-muted-foreground">{gap.howTo}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
