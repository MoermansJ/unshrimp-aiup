import { appendFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";

const KEPT_DAYS = 30;
const DAY_MS = 86_400_000;
const SCANS = "scans";
const LOGS = "check-logs";

const ownFolder = () => process.env.UNSHRIMP_FOLDER || join(homedir(), ".unshrimp");

export function keepScan({ sessionId, stepId, file, findings, log }) {
  const now = Date.now();
  const folder = join(ownFolder(), SCANS, sessionId);
  mkdirSync(folder, { recursive: true });
  const scan = { id: randomUUID(), hook: "ast-grep-scan", sessionId, stepId, time: now, file, findings, log };
  appendFileSync(join(folder, `${new Date(now).toISOString().slice(0, 10)}.jsonl`), `${JSON.stringify(scan)}\n`);
}

export function keepLog(name, text) {
  const folder = join(ownFolder(), LOGS);
  mkdirSync(folder, { recursive: true });
  const path = join(folder, `${name}-${new Date().toISOString().replace(/[:.]/g, "-")}.txt`);
  writeFileSync(path, text);
  return path;
}

export function removeOld() {
  for (const folder of [join(ownFolder(), SCANS), join(ownFolder(), LOGS)]) {
    removeOldFiles(folder, Date.now() - KEPT_DAYS * DAY_MS);
  }
}

function removeOldFiles(folder, oldest) {
  for (const entry of list(folder)) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      removeOldFiles(path, oldest);
      if (list(path).length === 0) rmSync(path, { recursive: true, force: true });
    } else if (/\.(jsonl|txt)$/.test(entry.name) && statSync(path).mtimeMs < oldest) {
      rmSync(path, { force: true });
    }
  }
}

function list(folder) {
  try {
    return readdirSync(folder, { withFileTypes: true });
  } catch {
    return [];
  }
}
