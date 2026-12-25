import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { check, docs, statusOf } from "../../scripts/shared/check-document.mjs";

process.chdir(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());

const read = (path) => (existsSync(path) ? readFileSync(path, "utf8") : null);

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
