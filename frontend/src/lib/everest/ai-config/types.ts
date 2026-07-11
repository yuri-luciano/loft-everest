import type { CriticityLevel, ImpactType } from "../auditor/types";

export type SmartLetter = "S" | "M" | "A" | "R" | "T";

export interface AiCriterionRule {
  key: SmartLetter;
  title: string;
  simRule: string;
  naoRule: string;
  userGuide: string;
  /** Alternate phrasings shown in SMART gap cards (same meaning, varied wording). */
  userGuideVariants?: string[];
}

export interface AiImpactTypeRule {
  type: ImpactType;
  description: string;
  keywords: string;
}

export interface AiCriticityBand {
  minPercent: number;
  label: CriticityLevel;
  executiveInsight: string;
}

export interface AiAuditorConfig {
  version: number;
  updatedAt: string;
  personaTitle: string;
  personaDescription: string;
  criteria: AiCriterionRule[];
  pointsPerCriterion: number;
  perfectSuggestion: string;
  rewriteHint: string;
  rNaoHint: string;
  outputJsonSchema: string;
  impactTypes: AiImpactTypeRule[];
  criticityBands: AiCriticityBand[];
  fallback: {
    actionVerbs: string;
    vaguePatterns: string;
    relevanceDirectKeywords: string;
    relevanceEnablerKeywords: string;
    relevanceEfficiencyKeywords: string;
    minMeaningfulTasks: number;
    juniorOverreachWeight: number;
    minNameLength: number;
  };
  geminiModel: string;
  geminiTemperature: number;
}
