import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { shorten } from "./repositories.mjs";

const FILES_PER_RUN = 40;
const APPLIED = /^sg: entity\|file\|.*: language=(\w+),appliedRuleCount=(\d+)/gm;
const isWindows = process.platform === "win32";

export const isScannable = (path) => /\.tsx?$/.test(path);
export const configOf = (projectDir) => join(projectDir, ".claude", "ast-grep", "sgconfig.yml");

export function scanFiles(projectDir, files) {
  const config = configOf(projectDir);
  if (!existsSync(config)) throw new Error(`${config} does not exist`);
  const place = (path) => (relative(projectDir, path) || path).replaceAll("\\", "/");
  const startedAt = Date.now();
  const commands = [];
  const findings = [];
  const applied = [];
  for (let start = 0; start < files.length; start += FILES_PER_RUN) {
    const part = files.slice(start, start + FILES_PER_RUN);
    const result = run(argsOf(config, part));
    commands.push(`$ ${["npx", ...argsOf(place(config), part.map(place)).map(quote)].join(" ")}`);
    findings.push(...result.findings);
    applied.push(...[...result.notes.matchAll(APPLIED)].map(([, language, ruleCount]) => ({ language, ruleCount: Number(ruleCount) })));
  }
  const total = findings.length === 0 ? "No violations" : count(findings.length, "violation");
  const log = [
    ...commands,
    ...describeRules(config, applied, findings),
    describeFiles(projectDir, files, findings),
    ...findings.map(describe),
    `${total} in ${count(files.length, "file")}. Took ${((Date.now() - startedAt) / 1000).toFixed(1)} s.`,
  ];
  return { findings, log: log.join("\n\n") };
}

export const count = (number, noun) => `${number} ${noun}${number === 1 ? "" : "s"}`;

function describeFiles(projectDir, files, findings) {
  const lines = files.map((path) => {
    const own = findings.filter(({ file }) => resolve(file) === resolve(path)).length;
    return own === 0 ? `✓ ${shorten(projectDir, path)}` : `✗ ${shorten(projectDir, path)}: ${count(own, "violation")}`;
  });
  return [`${count(files.length, "file")} scanned:`, ...lines].join("\n");
}

function describeRules(config, applied, findings) {
  const broken = new Set(findings.map(({ ruleId }) => ruleId));
  return [...new Set(applied.map(({ language }) => language))].sort().map((language) => {
    const own = applied.filter((each) => each.language === language);
    const ruleCount = Math.max(...own.map((each) => each.ruleCount));
    const rules = rulesFor(config, language);
    const title = `${count(ruleCount, "rule")} checked in ${count(own.length, `${language} file`)}`;
    if (ruleCount === 0 || own.some((each) => each.ruleCount !== rules.length)) return title;
    return [`${title}:`, ...rules.map(({ id, message }) => `${broken.has(id) ? "✗" : "✓"} ${id}: ${message}`)].join("\n");
  });
}

function rulesFor(config, language) {
  const folder = join(dirname(config), "rules");
  const valueOf = (rule, key) => new RegExp(`^${key}:\\s*(.+?)\\s*$`, "m").exec(rule)?.[1] ?? "";
  return readdirSync(folder)
    .filter((name) => /\.ya?ml$/.test(name))
    .flatMap((name) => readFileSync(join(folder, name), "utf8").split(/^---\s*$/m))
    .map((rule) => ({ id: valueOf(rule, "id"), language: valueOf(rule, "language"), message: valueOf(rule, "message") }))
    .filter((rule) => rule.language.toLowerCase() === language.toLowerCase());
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

const quote = (arg) => (/[^\w@./\\:=-]/.test(arg) ? `"${arg}"` : arg);

const argsOf = (config, files) => [
  ...["--yes", "--package=@ast-grep/cli", "--", "ast-grep", "scan"],
  ...["--json=compact", "--inspect=entity", "--config", config, ...files],
];

function run(args) {
  const { stdout, stderr, error } = spawnSync(isWindows ? ["npx.cmd", ...args.map(quote)].join(" ") : "npx", isWindows ? [] : args, {
    shell: isWindows,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });
  if (error || !stdout.trim().startsWith("[")) {
    throw new Error((error?.message || stderr || "ast-grep gave no result").trim());
  }
  return { findings: JSON.parse(stdout), notes: stderr };
}
