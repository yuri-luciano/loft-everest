import type { Goal } from "@/lib/everest/types";
import { getAiConfig } from "@/lib/everest/ai-config/storage";
import { DEFAULT_AI_CONFIG } from "@/lib/everest/ai-config/defaults";
import type { AiCriterionRule, SmartLetter } from "@/lib/everest/ai-config/types";
import { cn } from "@/lib/utils";

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickVariant(options: string[], goalId: string, letter: SmartLetter, field: string): string {
  if (!options.length) return "";
  if (options.length === 1) return options[0]!;
  const index = hashSeed(`${goalId}:${letter}:${field}`) % options.length;
  return options[index]!;
}

function guideVariants(criterion: AiCriterionRule): string[] {
  if (criterion.userGuideVariants?.length) return criterion.userGuideVariants;
  return [criterion.userGuide];
}

function criterionLabel(criterion: AiCriterionRule): string {
  return criterion.title.replace(/\(.*\)/, "").trim();
}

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
  const config = getAiConfig();

  return (["S", "M", "A", "R", "T"] as const)
    .filter((letter) => smartLetterFails(goal, letter))
    .map((letter) => {
      const criterion = config.criteria.find((c) => c.key === letter)!;
      return {
        letter,
        title: criterionLabel(criterion),
        howTo: pickVariant(guideVariants(criterion), goal.id, letter, "guide"),
      };
    });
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
