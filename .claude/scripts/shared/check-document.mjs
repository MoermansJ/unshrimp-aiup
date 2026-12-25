import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const docs = ["requirements", "use-cases", "test-scenarios"];
const prefix = { "use-cases": "## UC-", "test-scenarios": "## TS-" };
const templates = ".claude/skills/aiup-feature/templates";
const valid = ["draft", "approved", "finished"];

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);
export const statusOf = (text) => (text ? (text.match(/^status:\s*(\w+)/m)?.[1] ?? "missing") : "missing");
const fixed = (template, mark) =>
  template.split("\n").map((l) => l.trim()).filter((l) => l.startsWith(mark) && !l.includes("<"));

export const check = (name, text, projectDir = ".") => {
  const out = [];
  const lines = text.split("\n").map((l) => l.trim());
  const template = read(join(projectDir, templates, `${name}.md`));
  if (!template) out.push(`${name}: template file is missing`);
  if (!valid.includes(statusOf(text))) out.push(`${name}: status must be draft, approved or finished`);

  let at = -1;
  for (const h of fixed(template ?? "", "## ")) {
    const i = lines.findIndex((l, n) => n > at && l === h);
    if (i === -1) out.push(`${name}: missing or misplaced "${h}"`);
    else at = i;
  }
  if (lines.filter((l) => l.startsWith("## ")).at(-1) !== "## Open questions") {
    out.push(`${name}: "## Open questions" must be the last section`);
  }
  if (prefix[name]) {
    const blocks = lines.filter((l) => l.startsWith(prefix[name])).length;
    if (blocks === 0) out.push(`${name}: no ${prefix[name].slice(3)}nnn block yet`);
    for (const h of fixed(template ?? "", "### ")) {
      if (lines.filter((l) => l === h).length < blocks) out.push(`${name}: "${h}" is missing in some block`);
    }
  }

  const start = lines.indexOf("## Open questions");
  const unanswered = start === -1 ? 0 : lines.slice(start).filter((l) => l.startsWith("- [ ]")).length;
  if (unanswered > 0) {
    out.push(statusOf(text) === "draft"
      ? `${name}: ${unanswered} open question(s) to answer before approval`
      : `${name}: ${statusOf(text)} with ${unanswered} unanswered open question(s)`);
  }
  return out;
};
