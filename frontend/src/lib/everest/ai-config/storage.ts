import { useSyncExternalStore } from "react";
import { DEFAULT_AI_CONFIG } from "./defaults";
import type { AiAuditorConfig } from "./types";

const STORAGE_KEY = "everest.ai-config";

let cache: AiAuditorConfig | null = null;

function readConfig(): AiAuditorConfig {
  if (typeof window === "undefined") return DEFAULT_AI_CONFIG;
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    const parsed = JSON.parse(raw) as AiAuditorConfig;
    cache = {
      ...DEFAULT_AI_CONFIG,
      ...parsed,
      criteria: DEFAULT_AI_CONFIG.criteria.map((def) => {
        const saved = parsed.criteria?.find((c) => c.key === def.key);
        if (!saved) return def;
        return {
          ...def,
          ...saved,
          userGuideVariants: saved.userGuideVariants?.length ? saved.userGuideVariants : def.userGuideVariants,
        };
      }),
    };
    return cache;
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

function writeConfig(config: AiAuditorConfig) {
  cache = config;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  window.dispatchEvent(new Event("everest-ai-config"));
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handler = () => listener();
  window.addEventListener("everest-ai-config", handler);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("everest-ai-config", handler);
  };
}

export function getAiConfig(): AiAuditorConfig {
  return readConfig();
}

export function saveAiConfig(config: AiAuditorConfig) {
  writeConfig({ ...config, updatedAt: new Date().toISOString() });
}

export function resetAiConfig() {
  cache = null;
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event("everest-ai-config"));
}

export function useAiConfig(): AiAuditorConfig {
  return useSyncExternalStore(subscribe, readConfig, () => DEFAULT_AI_CONFIG);
}
