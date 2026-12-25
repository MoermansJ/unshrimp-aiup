import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const claudeDir = join(here, "..", "..");
const script = join(here, "stage.mjs");
const TEST = "node -e \"process.exit(require('fs').readFileSync('price.ts','utf8').includes('bug')?1:0)\"";

function setUp(t) {
  const root = mkdtempSync(join(tmpdir(), "stage-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 3 }));
  const project = join(root, "shop-aiup");
  const source = join(root, "shop");
  const own = join(root, "own");
  const put = (folder, name, content) => {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), content);
  };
  const git = (folder, ...args) => execFileSync("git", args, { cwd: folder, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const commit = (folder) => {
    git(folder, "add", "-A");
    git(folder, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "work");
    return git(folder, "rev-parse", "HEAD").trim();
  };
  cpSync(join(claudeDir, "ast-grep"), join(project, ".claude", "ast-grep"), { recursive: true });
  cpSync(join(claudeDir, "skills"), join(project, ".claude", "skills"), { recursive: true });
  put(project, ".gitignore", ".claude/repositories.local.json\n");
  put(project, ".claude/repositories.local.json", JSON.stringify({ shop: source }));
  put(project, ".claude/checks.json", JSON.stringify({ shop: { Tests: [TEST] } }));
  put(source, "price.ts", "export const price = 1;\n");
  put(source, "tax.ts", "export const tax = 1;\n");
  for (const folder of [project, source]) {
    git(folder, "init", "-q");
    commit(folder);
  }
  let count = 0;
  const say = (text, session = "s1") => {
    const uuid = `message-${++count}`;
    const entry = { type: "user", uuid, origin: { kind: "human" }, message: { content: text } };
    const path = join("projects", "shop", `${session}.jsonl`);
    const before = existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "";
    put(root, path, `${before}${JSON.stringify(entry)}\n`);
    return uuid;
  };
  const run = (args, session = "s1", env = {}) => {
    const { status, stdout, stderr } = spawnSync("node", [script, ...args], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...process.env,
        CLAUDE_PROJECT_DIR: project,
        CLAUDE_CONFIG_DIR: root,
        UNSHRIMP_FOLDER: own,
        CLAUDE_CODE_SESSION_ID: session,
        ...env,
      },
    });
    return { status, output: stdout + stderr };
  };
  const ok = (...args) => {
    const result = run(args);
    assert.equal(result.status, 0, result.output);
    return result.output;
  };
  const refused = (...args) => {
    const result = run(args);
    assert.equal(result.status, 1, result.output);
    return result.output;
  };
  const record = () => JSON.parse(readFileSync(join(project, "stages", "checkout.json"), "utf8"));
  const startCode = (name = "Contract", ...more) => ok("start", "--feature", "checkout", "--name", name, "--repository", "shop", ...more);
  return { root, project, source, own, put, git, commit, say, run, ok, refused, record, startCode };
}

function contentsOf(folder) {
  const names = readdirSync(folder, { recursive: true }).filter((name) => statSync(join(folder, name)).isFile());
  return Object.fromEntries(
    names.map((name) => [name, createHash("sha256").update(readFileSync(join(folder, name))).digest("hex") + statSync(join(folder, name)).mtimeMs]),
  );
}

test("a stage is recorded from start to finish (TS-035, TS-040, BR-014, BR-016, BR-017)", (t) => {
  const { project, source, put, git, commit, say, ok, record, startCode } = setUp(t);
  say("build the contract");
  startCode("Contract", "--from", "requirements.md");
  const before = git(source, "rev-parse", "HEAD").trim();
  put(source, "price.ts", "export const price = 2;\n");
  put(source, "new.ts", "export const added = 1;\n");
  ok("check");
  const marker = ok("turn", "--title", 'Build the "contract"', "--request", "Review it");
  assert.equal(marker.trim(), 'aiup-stage {"stageId":"checkout-1","title":"Build the \\"contract\\"","request":"Review it"}');
  const approval = say("Looks good, commit it");
  ok("review");
  const after = commit(source);
  assert.match(ok("finish", "--title", "Commit the contract"), /aiup-stage .*"title":"Commit the contract"/);
  const [stage] = record().stages;
  assert.deepEqual(
    { ...stage, startedAt: "", finishedAt: "", checks: stage.checks.map(({ name, result }) => [name, result]) },
    {
      id: "checkout-1",
      name: "Contract",
      isAdHoc: false,
      status: "finished",
      repository: "shop",
      startedFrom: ["requirements.md"],
      startedAt: "",
      finishedAt: "",
      checks: [["ast-grep", "passed"], ["Tests", "passed"], ["Reviewed", "passed"]],
      sessions: ["s1"],
      commits: { before, after },
      review: { sessionId: "s1", turnId: approval },
    },
  );
  assert.doesNotMatch(JSON.stringify(record()), /Looks good|Build the|price/);
  assert.equal(git(project, "status", "--porcelain", "-uall").trim(), "?? stages/checkout.json");
});

test("only one stage can be ongoing (TS-036, BR-015)", (t) => {
  const { refused, record, startCode } = setUp(t);
  startCode("Service logic");
  const before = record();
  assert.match(refused("start", "--feature", "checkout", "--name", "Page", "--repository", "shop"), /"Service logic" is still ongoing/);
  assert.deepEqual(record(), before);
});

test("a failing check keeps the stage ongoing (TS-037, BR-014)", (t) => {
  const { source, put, refused, ok, record, startCode } = setUp(t);
  startCode();
  put(source, "price.ts", 'export const price = "bug";\n');
  refused("check");
  const results = () => record().stages[0].checks.map(({ result }) => result);
  assert.deepEqual(results(), ["passed", "failed", "waiting"]);
  assert.match(refused("finish"), /The check "Tests" failed/);
  assert.equal(record().stages[0].status, "ongoing");
  put(source, "price.ts", "export const price = 2;\n");
  ok("check");
  assert.deepEqual(results(), ["passed", "passed", "waiting"]);
});

test("a change after the checks makes them and the review out of date (TS-039, BR-014)", (t) => {
  const { source, put, commit, say, ok, refused, startCode } = setUp(t);
  startCode();
  put(source, "price.ts", "export const price = 2;\n");
  ok("check");
  say("approved");
  ok("review");
  put(source, "price.ts", "export const price = 3;\n");
  commit(source);
  const output = refused("finish");
  assert.match(output, /Files changed after "Tests"\. Run check again/);
  assert.match(output, /Files changed after "Reviewed"\. They have to be reviewed again/);
});

test("a code stage cannot be finished without a review (TS-041, BR-016)", (t) => {
  const { source, put, commit, ok, refused, startCode } = setUp(t);
  startCode();
  put(source, "price.ts", "export const price = 2;\n");
  ok("check");
  commit(source);
  assert.equal(refused("finish").trim().split("\n").slice(1).join("\n"), "- The review is missing.");
});

test("a document is reviewed by its status (TS-041, BR-016)", (t) => {
  const { project, put, commit, say, ok, refused, record } = setUp(t);
  const document = (status) =>
    readFileSync(join(claudeDir, "skills/aiup-feature/templates/requirements.md"), "utf8")
      .replace(/\r\n/g, "\n")
      .replace(/<[^>]+>/g, "x")
      .replace("- [ ] x", "- [x] x")
      .replace("status: draft", `status: ${status}`);
  ok("start", "--feature", "checkout", "--name", "Requirements", "--document", "requirements");
  assert.match(refused("check"), /requirements: the document is missing/);
  put(project, "docs/checkout/requirements.md", document("draft"));
  ok("check");
  assert.deepEqual(record().stages[0].checks.map(({ result }) => result), ["passed", "waiting"]);
  commit(project);
  assert.match(refused("finish"), /The review is missing: the document is not approved/);
  const approval = say("approved");
  put(project, "docs/checkout/requirements.md", document("approved"));
  put(project, "docs/other/requirements.md", "a draft of another feature");
  assert.match(refused("finish"), /Not committed: docs\/checkout\/requirements\.md/);
  ok("check");
  execFileSync("git", ["add", "docs/checkout"], { cwd: project });
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "docs"], { cwd: project });
  ok("finish");
  const [stage] = record().stages;
  assert.deepEqual([stage.status, stage.repository, stage.review.turnId], ["finished", basename(project), approval]);
});

test("a stage cannot be finished with uncommitted or no work (TS-042, BR-014)", (t) => {
  const { source, put, say, ok, refused, startCode } = setUp(t);
  startCode();
  say("approved");
  ok("check");
  ok("review");
  assert.match(refused("finish"), /No commit was made since the start/);
  put(source, "price.ts", "export const price = 2;\n");
  assert.match(refused("finish"), /Not committed: price\.ts/);
});

test("the script leaves no trace in the source repository (TS-043, BR-018)", (t) => {
  const { source, put, commit, say, ok, startCode } = setUp(t);
  startCode();
  put(source, "price.ts", "export const price = 2;\n");
  put(source, "new.ts", "export const added = 1;\n");
  const uncommitted = contentsOf(source);
  ok("check");
  assert.deepEqual(contentsOf(source), uncommitted);
  commit(source);
  const committed = contentsOf(source);
  say("approved");
  ok("review");
  ok("finish");
  startCode("Next");
  assert.deepEqual(contentsOf(source), committed);
});

test("code changed by a command is scanned by the checks, and every scan is kept (TS-050, BR-013, BR-019, BR-022)", (t) => {
  const { source, own, put, refused, startCode } = setUp(t);
  startCode();
  put(source, "price.ts", "// tax\nexport const price = 2;\n");
  put(source, "new.tsx", "export const a = 1;\n");
  assert.match(refused("check"), /ast-grep: failed \(1 violation in 2 scanned files\)/);
  const folder = join(own, "scans", "s1");
  const scans = readdirSync(folder).flatMap((name) => readFileSync(join(folder, name), "utf8").trim().split("\n")).map((line) => JSON.parse(line));
  assert.deepEqual(
    scans.map(({ file, stepId, findings }) => [file, stepId, findings]).sort(),
    [["new.tsx", undefined, []], ["price.ts", undefined, [{ rule: "no-comments", text: "// tax" }]]],
  );
  assert.equal(readdirSync(join(own, "check-logs")).length, 1);
});

test("the ast-grep check does not pass when the scan cannot run (TS-048, BR-021)", (t) => {
  const { project, source, put, refused, startCode } = setUp(t);
  startCode();
  put(project, ".claude/ast-grep/sgconfig.yml", "ruleDirs: [missing]\n");
  put(source, "price.ts", "export const price = 2;\n");
  assert.match(refused("check"), /ast-grep: failed\nast-grep could not run/);
});

test("a stage in another session gets that session too (FR-010, UC-004 2a)", (t) => {
  const { run, record, startCode } = setUp(t);
  startCode();
  assert.equal(run(["turn", "--title", "Go on"], "s2").status, 0);
  assert.equal(run(["turn", "--title", "Go on"], "s2").status, 0);
  assert.deepEqual(record().stages[0].sessions, ["s1", "s2"]);
});

test("wrong use changes nothing and says what to do", (t) => {
  const { project, refused, run } = setUp(t);
  assert.match(refused("begin"), /stage\.mjs <command>/);
  assert.match(refused("turn", "--title", "x"), /No stage is ongoing/);
  assert.match(refused("start", "--feature", "../x", "--name", "x", "--repository", "shop"), /kebab-case/);
  assert.match(refused("start", "--feature", "checkout", "--name", "x", "--repository", "bank"), /no checks for "bank"/);
  assert.match(run(["start", "--feature", "checkout", "--name", "x", "--repository", "shop"], "").output, /No session found/);
  assert.equal(existsSync(join(project, "stages")), false);
});
