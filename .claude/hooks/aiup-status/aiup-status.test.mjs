import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  cpSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "aiup-status.mjs");
const templatesDir = join(here, "..", "..", "skills", "aiup-feature", "templates");
const docNames = ["requirements", "use-cases", "test-scenarios"];

function makeFixture() {
  const dir = mkdtempSync(join(tmpdir(), "aiup-status-test-"));
  const dest = join(dir, ".claude", "skills", "aiup-feature", "templates");
  mkdirSync(dest, { recursive: true });
  cpSync(templatesDir, dest, { recursive: true });
  return dir;
}

// Fills every <placeholder> with a plain word and sets the status line,
// so the fixture stays a valid instance of whatever the template currently is.
function filledTemplate(name, status) {
  const text = readFileSync(join(templatesDir, `${name}.md`), "utf8").replace(/\r\n/g, "\n");
  return text.replace(/<[^>]+>/g, "x").replace(/status: draft/, `status: ${status}`);
}

function writeDoc(dir, feature, name, content) {
  const docDir = join(dir, "docs", feature);
  mkdirSync(docDir, { recursive: true });
  writeFileSync(join(docDir, `${name}.md`), content);
}

function writeFeature(dir, feature, status = "draft", overrides = {}) {
  for (const name of docNames) {
    writeDoc(dir, feature, name, overrides[name] ?? filledTemplate(name, status));
  }
}

function runStatus(projectDir, cwd = projectDir) {
  const env = { ...process.env, CLAUDE_PROJECT_DIR: projectDir };
  return execFileSync("node", [scriptPath], { cwd, env, encoding: "utf8" }).trim();
}

test("the status is the same from another folder (TS-051, C-009)", () => {
  const dir = makeFixture();
  writeFeature(dir, "dummy", "draft");
  assert.equal(runStatus(dir, join(dir, "docs", "dummy")), runStatus(dir));
  assert.match(runStatus(dir), /Feature dummy/);
  rmSync(dir, { recursive: true, force: true });
});

test("a missing docs/ directory reports a distinct warning, not the idle message", () => {
  const dir = makeFixture();
  const out = runStatus(dir);
  assert.match(out, /WARNING: docs\/ does not exist/);
  assert.doesNotMatch(out, /No open feature/);
  rmSync(dir, { recursive: true, force: true });
});

test("an empty-but-present docs/ directory reports the plain idle message", () => {
  const dir = makeFixture();
  mkdirSync(join(dir, "docs"));
  const out = runStatus(dir);
  assert.match(out, /No open feature/);
  assert.doesNotMatch(out, /WARNING: docs\/ does not exist/);
  rmSync(dir, { recursive: true, force: true });
});

test("fresh draft feature reports draft status and one open-question warning per document", () => {
  const dir = makeFixture();
  writeFeature(dir, "dummy", "draft");
  const out = runStatus(dir);
  assert.match(out, /Feature dummy: requirements draft, use-cases draft, test-scenarios draft/);
  assert.match(out, /requirements: 1 open question\(s\) to answer before approval/);
  assert.match(out, /use-cases: 1 open question\(s\) to answer before approval/);
  assert.match(out, /test-scenarios: 1 open question\(s\) to answer before approval/);
  assert.match(out, /Ask the reviewer to review and approve it/);
  rmSync(dir, { recursive: true, force: true });
});

test("a missing heading is reported by name", () => {
  const dir = makeFixture();
  const broken = filledTemplate("requirements", "draft").replace(
    "## Non-functional requirements\n\n### NFR-001 x\nx\nRationale: x\n\n",
    ""
  );
  writeFeature(dir, "dummy", "draft", { requirements: broken });
  const out = runStatus(dir);
  assert.match(out, /missing or misplaced "## Non-functional requirements"/);
  rmSync(dir, { recursive: true, force: true });
});

test("headings out of order are reported as missing or misplaced", () => {
  const dir = makeFixture();
  const text = filledTemplate("requirements", "draft");
  const constraintsBlock = "## Constraints\n\n### C-001 x\nx\nRationale: x\n\n";
  const glossaryBlock = "## Glossary\n\n- **x**: x\n\n";
  assert.ok(text.includes(constraintsBlock), "fixture assumption: Constraints block text matched");
  assert.ok(text.includes(glossaryBlock), "fixture assumption: Glossary block text matched");
  const swapped = text.replace(constraintsBlock + glossaryBlock, glossaryBlock + constraintsBlock);
  writeFeature(dir, "dummy", "draft", { requirements: swapped });
  const out = runStatus(dir);
  assert.match(out, /missing or misplaced "## (Constraints|Glossary)"/);
  rmSync(dir, { recursive: true, force: true });
});

test("approved status with an unanswered open question escalates the warning", () => {
  const dir = makeFixture();
  writeFeature(dir, "dummy", "approved");
  const out = runStatus(dir);
  assert.match(out, /requirements: approved with 1 unanswered open question\(s\)/);
  assert.match(out, /use-cases: approved with 1 unanswered open question\(s\)/);
  assert.match(out, /test-scenarios: approved with 1 unanswered open question\(s\)/);
  rmSync(dir, { recursive: true, force: true });
});

test("an invalid status value is flagged", () => {
  const dir = makeFixture();
  writeFeature(dir, "dummy", "bogus");
  const out = runStatus(dir);
  assert.match(out, /requirements: status must be draft, approved or finished/);
  rmSync(dir, { recursive: true, force: true });
});

test("a fully finished feature with no open questions drops out of the report", () => {
  const dir = makeFixture();
  const overrides = {};
  for (const name of docNames) {
    overrides[name] = filledTemplate(name, "finished").replace("- [ ] x", "- [x] x (resolved)");
  }
  writeFeature(dir, "dummy", "finished", overrides);
  const out = runStatus(dir);
  assert.doesNotMatch(out, /dummy/);
  assert.match(out, /No open feature/);
  rmSync(dir, { recursive: true, force: true });
});

test("a missing template file is reported", () => {
  const dir = makeFixture();
  writeFeature(dir, "dummy", "draft");
  rmSync(join(dir, ".claude", "skills", "aiup-feature", "templates", "use-cases.md"));
  const out = runStatus(dir);
  assert.match(out, /use-cases: template file is missing/);
  rmSync(dir, { recursive: true, force: true });
});
