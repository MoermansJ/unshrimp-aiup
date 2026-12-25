import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { configOf, describe, isScannable, scanFiles } from "../../scripts/shared/ast-grep.mjs";
import { keepScans, lastRun, removeOld } from "../../scripts/shared/own-folder.mjs";
import { shorten } from "../../scripts/shared/repositories.mjs";
import { changedFiles } from "./changed-files.mjs";

const REPORTED = 2;
const FAILED = 1;

const { session_id: sessionId, transcript_path: transcriptPath, stop_hook_active: isRepeated } = JSON.parse(readFileSync(0, "utf8"));
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

if (!sessionId || !transcriptPath || !existsSync(configOf(projectDir))) {
  process.exit(0);
}

let files;
let readUntil;
let result;
try {
  const last = lastRun(sessionId);
  const changed = changedFiles(transcriptPath, last.readUntil);
  readUntil = changed.readUntil;
  const canScan = (path) => isScannable(path) && existsSync(path);
  if (!changed.files.some(isScannable)) {
    process.exit(0);
  }
  files = [...new Set([...changed.files, ...last.broken].map((path) => resolve(path)))].filter(canScan);
  if (files.length === 0) {
    process.exit(0);
  }
  result = scanFiles(projectDir, files);
} catch (error) {
  process.stderr.write(`ast-grep-scan failed to run: ${error.message}\n`);
  process.exit(isRepeated ? FAILED : REPORTED);
}

const { findings, log } = result;
let isKept = false;

try {
  const runId = randomUUID();
  const exitCode = findings.length > 0 ? REPORTED : 0;
  keepScans(
    sessionId,
    files.map((path, index) => ({
      runId,
      readUntil,
      path,
      file: shorten(projectDir, path),
      findings: findings.filter(({ file }) => resolve(file) === path).map(({ ruleId, text }) => ({ rule: ruleId, text })),
      exitCode,
      ...(index === 0 && { log }),
    })),
  );
  isKept = true;
  removeOld();
} catch (error) {
  process.stderr.write(`The result of the scan could not be kept: ${error.message}\n`);
}

if (findings.length > 0) {
  process.stderr.write(`ast-grep findings for ${files.length === 1 ? files[0] : `${files.length} files`}:\n${findings.map(describe).join("\n\n")}\n`);
  process.exitCode = isRepeated && !isKept ? FAILED : REPORTED;
}
