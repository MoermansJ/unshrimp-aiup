import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";

const docs = ["requirements", "use-cases", "test-scenarios"];
const prefix = { "use-cases": "## UC-", "test-scenarios": "## TS-" };
const templates = ".claude/skills/aiup-feature/templates";
const valid = ["draft", "approved", "finished"];

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);
const statusOf = (text) => (text ? (text.match(/^status:\s*(\w+)/m)?.[1] ?? "missing") : "missing");
const fixed = (template, mark) =>
  template.split("\n").map((l) => l.trim()).filter((l) => l.startsWith(mark) && !l.includes("<"));

const check = (name, text) => {
  const out = [];
  const lines = text.split("\n").map((l) => l.trim());
  const template = read(`${templates}/${name}.md`);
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

const next = (feature, s) => {
  for (const d of docs) {
    if (s[d] === "missing") return `Generate docs/${feature}/${d}.md from its template as draft.`;
    if (s[d] === "draft") return `docs/${feature}/${d}.md is draft. Ask the reviewer to review and approve it. Do not continue.`;
  }
  return "Implement until the scenarios pass, then set all three documents to finished.";
};

if (!existsSync("docs")) {
  console.log(
    "AIUP routine. WARNING: docs/ does not exist in this working directory. If a feature should be in progress, check that the session is in the right folder. To start one, create docs/<feature>/ and begin with requirements.md."
  );
  process.exit(0);
}

const features = readdirSync("docs").filter((f) => statSync(`docs/${f}`).isDirectory());

const open = features
  .map((f) => ({
    f,
    s: Object.fromEntries(docs.map((d) => [d, statusOf(read(`docs/${f}/${d}.md`))])),
    warnings: docs.flatMap((d) => { const t = read(`docs/${f}/${d}.md`); return t ? check(d, t) : []; }),
  }))
  .filter(({ s }) => !docs.every((d) => s[d] === "finished"));

if (open.length === 0) {
  console.log("AIUP routine. No open feature. When asked for one, create docs/<feature>/ and start with requirements.md.");
} else {
  for (const { f, s, warnings } of open) {
    const w = warnings.length ? ` WARNINGS: ${warnings.join("; ")}.` : "";
    console.log(`AIUP routine. Feature ${f}: ${docs.map((d) => `${d} ${s[d]}`).join(", ")}. Next: ${next(f, s)}${w}`);
  }
}
