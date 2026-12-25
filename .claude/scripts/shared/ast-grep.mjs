import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const FILES_PER_RUN = 40;
const isWindows = process.platform === "win32";

export const isScannable = (path) => /\.tsx?$/.test(path);
export const configOf = (projectDir) => join(projectDir, ".claude", "ast-grep", "sgconfig.yml");

export function scanFiles(projectDir, files) {
  const config = configOf(projectDir);
  if (!existsSync(config)) throw new Error(`${config} does not exist`);
  const findings = [];
  for (let start = 0; start < files.length; start += FILES_PER_RUN) {
    findings.push(...run(config, files.slice(start, start + FILES_PER_RUN)));
  }
  return findings;
}

export function describe({ severity, ruleId, message, file, range, lines, text }) {
  const { line, column } = range.start;
  const number = String(line + 1);
  const gap = " ".repeat(number.length);
  const first = (lines || text).split("\n")[0].trimEnd();
  return [
    `${severity ?? "error"}[${ruleId}]: ${message}`,
    `${gap} ┌─ ${file}:${number}:${column + 1}`,
    `${gap} │`,
    `${number} │ ${first}`,
  ].join("\n");
}

function run(config, files) {
  const args = ["--yes", "--package=@ast-grep/cli", "--", "ast-grep", "scan", "--json=compact", "--config", config, ...files];
  const quoted = args.map((arg) => (/[^\w@./\\:=-]/.test(arg) ? `"${arg}"` : arg));
  let output;
  try {
    output = execFileSync(isWindows ? ["npx.cmd", ...quoted].join(" ") : "npx", isWindows ? [] : args, {
      shell: isWindows,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (error) {
    output = error.stdout ?? "";
    if (!output.trim().startsWith("[")) throw new Error((error.stderr || error.message).trim());
  }
  return JSON.parse(output);
}
