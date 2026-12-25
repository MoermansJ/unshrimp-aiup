import { existsSync, readFileSync } from "node:fs";
import { configOf, describe, isScannable, scanFiles } from "../../scripts/shared/ast-grep.mjs";
import { keepScan, removeOld } from "../../scripts/shared/own-folder.mjs";
import { shorten } from "../../scripts/shared/repositories.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const filePath = input?.tool_input?.file_path;
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

if (!filePath || !isScannable(filePath) || !existsSync(configOf(projectDir))) {
  process.exit(0);
}

let found;
try {
  found = scanFiles(projectDir, [filePath]);
} catch (error) {
  process.stderr.write(`ast-grep-scan failed to run: ${error.message}\n`);
  process.exit(2);
}

const report = found.map(describe).join("\n\n");

try {
  if (input.session_id) {
    keepScan({
      sessionId: input.session_id,
      stepId: input.tool_use_id,
      file: shorten(projectDir, filePath),
      findings: found.map(({ ruleId, text }) => ({ rule: ruleId, text })),
      log: report || "No violations.",
    });
  }
  removeOld();
} catch (error) {
  process.stderr.write(`The result of the scan could not be kept: ${error.message}\n`);
}

if (found.length > 0) {
  process.stderr.write(`ast-grep findings for ${filePath}:\n${report}\n`);
  process.exit(2);
}
