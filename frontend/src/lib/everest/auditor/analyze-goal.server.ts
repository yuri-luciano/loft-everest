import { createServerFn } from "@tanstack/react-start";
import { loadBackendEnv } from "@/lib/load-backend-env.server";
import { DEFAULT_AI_CONFIG } from "@/lib/everest/ai-config/defaults";
import { buildAuditorSystemPrompt, buildAuditorUserPrompt } from "./prompt";
import { auditGoalFallback, parseGeminiAuditJson } from "./fallback-auditor";
import type { GoalAuditInput, GoalAuditResult } from "./types";

export const GEMINI_AUDITOR_MODEL = DEFAULT_AI_CONFIG.geminiModel;

async function callGemini(input: GoalAuditInput): Promise<GoalAuditResult> {
  const config = input.aiConfig ?? DEFAULT_AI_CONFIG;
  loadBackendEnv();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return auditGoalFallback(input, config);
  }

  const model = config.geminiModel || GEMINI_AUDITOR_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: `${buildAuditorSystemPrompt(config)}\n\n${buildAuditorUserPrompt(input)}` }],
      },
    ],
    generationConfig: {
      temperature: config.geminiTemperature ?? 0.2,
      responseMimeType: "application/json",
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    console.error("Gemini API error:", await res.text());
    return auditGoalFallback(input, config);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return auditGoalFallback(input, config);

  try {
    return parseGeminiAuditJson(text, input, config);
  } catch {
    return auditGoalFallback(input, config);
  }
}

export const analyzeGoalWithAuditor = createServerFn({ method: "POST" })
  .validator((data: GoalAuditInput) => data)
  .handler(async ({ data }): Promise<GoalAuditResult> => {
    return callGemini(data);
  });

export const getGeminiAuditorStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ configured: boolean; model: string }> => {
    loadBackendEnv();
    return {
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      model: GEMINI_AUDITOR_MODEL,
    };
  },
);
