import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const input = JSON.parse(readFileSync(0, "utf8"));
const filePath = input?.tool_input?.file_path;

if (!filePath || !/\.tsx?$/.test(filePath)) {
  process.exit(0);
}

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const sgconfig = `${projectDir}/.claude/ast-grep/sgconfig.yml`;

if (!existsSync(sgconfig)) {
  process.exit(0);
}

const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
const command = [
  npxBin,
  "--yes",
  "--package=@ast-grep/cli",
  "--",
  "ast-grep",
  "scan",
  "--config",
  JSON.stringify(sgconfig),
  JSON.stringify(filePath),
].join(" ");

try {
  execSync(command, { stdio: ["ignore", "pipe", "pipe"] });
  process.exit(0);
} catch (error) {
  if (error.status === null) {
    process.stderr.write(`ast-grep scan failed to run: ${error.message}\n`);
    process.exit(2);
  }
  const output = [error.stdout, error.stderr]
    .filter(Boolean)
    .map((chunk) => chunk.toString())
    .join("\n")
    .trim();
  process.stderr.write(`ast-grep findings for ${filePath}:\n${output}\n`);
  process.exit(2);
}
