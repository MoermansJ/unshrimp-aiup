import { exec } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, isScannable, scanFiles } from "../shared/ast-grep.mjs";
import { check, statusOf } from "../shared/check-document.mjs";
import { keepLog, keepScans } from "../shared/own-folder.mjs";

const SHOWN_LINES = 30;
const APPROVED = ["approved", "finished"];

export const documentsOf = (projectDir, { scope, documents }) =>
  documents.map((name) => {
    const path = join(projectDir, scope, `${name}.md`);
    return { name, text: existsSync(path) ? readFileSync(path, "utf8") : undefined };
  });

export function checkStructure(projectDir, stage) {
  const problems = documentsOf(projectDir, stage).flatMap(({ name, text }) => {
    if (text === undefined) return [`${name}: the document is missing`];
    const isDraft = statusOf(text) === "draft";
    return check(name, text, projectDir).filter((problem) => !(isDraft && problem.endsWith("to answer before approval")));
  });
  return { isPassed: problems.length === 0, output: problems.join("\n") };
}

export const isApproved = (projectDir, stage) =>
  documentsOf(projectDir, stage).every(({ text }) => APPROVED.includes(statusOf(text)));

export function scanChanges(projectDir, git, stage, sessionId) {
  const files = git.changedSince(stage.commits.before).filter(isScannable);
  let found;
  try {
    found = files.length === 0 ? [] : scanFiles(projectDir, files.map((file) => join(git.folder, file))).findings;
  } catch (error) {
    return { isPassed: false, output: `ast-grep could not run: ${error.message}` };
  }
  const isIn = (file) => (finding) => finding.file.replaceAll("\\", "/").endsWith(join(git.folder, file).replaceAll("\\", "/"));
  const scans = files.map((file) => {
    const own = found.filter(isIn(file));
    return {
      file,
      findings: own.map(({ ruleId, text }) => ({ rule: ruleId, text })),
      log: own.map(describe).join("\n\n") || "No violations.",
    };
  });
  if (scans.length > 0) keepScans(sessionId, scans);
  const count = `${found.length} violation${found.length === 1 ? "" : "s"} in ${files.length} scanned files`;
  return { isPassed: found.length === 0, output: [count, ...found.map(describe)].join("\n\n"), summary: count };
}

export async function runCommands(folder, commands, logName) {
  const runs = await Promise.all(commands.map((command) => runCommand(folder, command)));
  const output = runs.map(({ command, code, text }) => `$ ${command}\n${text.trimEnd()}\nExit code ${code}`).join("\n\n");
  const log = keepLog(logName, output);
  const failed = runs.filter(({ code }) => code !== 0);
  const shown = failed.map(({ command, text }) => `$ ${command}\n${text.trimEnd().split("\n").slice(-SHOWN_LINES).join("\n")}`);
  return { isPassed: failed.length === 0, output: shown.join("\n\n"), log };
}

function runCommand(folder, command) {
  const env = { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" };
  delete env.NODE_TEST_CONTEXT;
  return new Promise((done) => {
    exec(command, { cwd: folder, env, maxBuffer: 64 * 1024 * 1024, windowsHide: true }, (error, stdout, stderr) =>
      done({ command, code: error ? (error.code ?? 1) : 0, text: stdout + stderr }),
    ).stdin?.end();
  });
}
