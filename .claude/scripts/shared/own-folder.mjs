import { appendFileSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";

const KEPT_DAYS = 30;
const DAY_MS = 86_400_000;
const SCANS = "scans";
const LOGS = "check-logs";

const ownFolder = () => process.env.UNSHRIMP_FOLDER || join(homedir(), ".unshrimp");

export function keepScans(sessionId, scans) {
  const time = Date.now();
  const folder = join(ownFolder(), SCANS, sessionId);
  mkdirSync(folder, { recursive: true });
  const lines = scans.map((scan) => JSON.stringify({ id: randomUUID(), hook: "ast-grep-scan", sessionId, time, ...scan }));
  appendFileSync(join(folder, `${new Date(time).toISOString().slice(0, 10)}.jsonl`), lines.map((line) => `${line}\n`).join(""));
}

export function lastRun(sessionId) {
  const folder = join(ownFolder(), SCANS, sessionId);
  const names = list(folder).map(({ name }) => name).filter((name) => name.endsWith(".jsonl"));
  const scans = names.sort().flatMap((name) => readFileSync(join(folder, name), "utf8").split("\n").flatMap(parse));
  const last = scans.filter(({ runId, stepId }) => runId !== undefined || stepId !== undefined).at(-1);
  const own = last?.runId === undefined ? [] : scans.filter(({ runId }) => runId === last.runId);
  return {
    readUntil: last?.readUntil ?? last?.time ?? 0,
    broken: own.filter(({ findings }) => findings.length > 0).map(({ path }) => path),
  };
}

function parse(line) {
  try {
    return [JSON.parse(line)];
  } catch {
    return [];
  }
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
