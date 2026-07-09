import fs from "node:fs";
import path from "node:path";

let loaded = false;

function resolveBackendEnvPath(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "../backend/.env"),
    path.resolve(process.cwd(), "backend/.env"),
  ];
  return candidates.find((p) => fs.existsSync(p)) ?? null;
}

function applyEnvFile(content: string) {
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

/** Load secrets from backend/.env into process.env (server-only). */
export function loadBackendEnv() {
  if (loaded) return;
  loaded = true;

  const envPath = resolveBackendEnvPath();
  if (!envPath) return;

  try {
    applyEnvFile(fs.readFileSync(envPath, "utf8"));
  } catch {
    // Ignore missing or unreadable env in non-local environments
  }
}
