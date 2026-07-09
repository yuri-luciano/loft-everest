import { createServerFn } from "@tanstack/react-start";
import { loadBackendEnv } from "@/lib/load-backend-env.server";
import { buildAuditorSystemPrompt, buildAuditorUserPrompt } from "./prompt";
import { auditGoalFallback, parseGeminiAuditJson } from "./fallback-auditor";
import type { GoalAuditInput, GoalAuditResult } from "./types";

export const GEMINI_AUDITOR_MODEL = "gemini-2.5-flash";

async function callGemini(input: GoalAuditInput): Promise<GoalAuditResult> {
  loadBackendEnv();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return auditGoalFallback(input);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_AUDITOR_MODEL}:generateContent?key=${apiKey}`;
  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: `${buildAuditorSystemPrompt()}\n\n${buildAuditorUserPrompt(input)}` }],
      },
    ],
    generationConfig: {
      temperature: 0.2,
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
    return auditGoalFallback(input);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return auditGoalFallback(input);

  try {
    return parseGeminiAuditJson(text, input);
  } catch {
    return auditGoalFallback(input);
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
