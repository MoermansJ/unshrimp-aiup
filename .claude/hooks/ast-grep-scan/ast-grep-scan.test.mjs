import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  cpSync,
  existsSync,
  readFileSync,
  readdirSync,
  rmSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "ast-grep-scan.mjs");
const astGrepDir = join(here, "..", "..", "ast-grep");
const CLEAN = "export const x = 1;\n";
const COMMENT = "// tax\nexport const x = 1;\n";
let seconds = 0;

function makeFixture(t, { withSgconfig = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "ast-grep-scan-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  if (withSgconfig) {
    cpSync(astGrepDir, join(dir, ".claude", "ast-grep"), { recursive: true });
  }
  writeFileSync(join(dir, "session.jsonl"), "{half a line\n");
  return dir;
}

function change(dir, name, content, tool = "Write") {
  const path = join(dir, name);
  writeFileSync(path, content);
  const entry = {
    type: "assistant",
    timestamp: new Date(Date.parse("2026-12-25T10:00:00Z") + ++seconds * 1000).toISOString(),
    message: { content: [{ type: "tool_use", id: `t${seconds}`, name: tool, input: { file_path: path } }] },
  };
  appendFileSync(join(dir, "session.jsonl"), `${JSON.stringify(entry)}\n`);
  return path;
}

function endTurn(dir, { cwd = dir, env = {}, isRepeated = false } = {}) {
  const { status, stderr, stdout } = spawnSync("node", [scriptPath], {
    cwd,
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir, UNSHRIMP_FOLDER: join(dir, "own"), ...env },
    input: JSON.stringify({ session_id: "s1", transcript_path: join(dir, "session.jsonl"), stop_hook_active: isRepeated }),
    encoding: "utf8",
  });
  return { status, stderr, stdout };
}

const nothing = { status: 0, stderr: "", stdout: "" };

function keptScans(dir) {
  const folder = join(dir, "own", "scans", "s1");
  const names = existsSync(folder) ? readdirSync(folder) : [];
  return names.flatMap((name) => readFileSync(join(folder, name), "utf8").trim().split("\n")).map((line) => JSON.parse(line));
}

test("one scan at the end of the turn covers every changed file, also from another folder (TS-051, BR-021, BR-022)", (t) => {
  const dir = makeFixture(t);
  mkdirSync(join(dir, "docs"));
  change(dir, "clean.ts", CLEAN);
  change(dir, "notes.md", "// not code");
  change(dir, "price.tsx", COMMENT);
  change(dir, "clean.ts", CLEAN, "Edit");
  assert.equal(endTurn(dir, { cwd: join(dir, "docs") }).status, 2);
  const kept = keptScans(dir);
  assert.deepEqual(
    kept.map(({ hook, sessionId, file, findings, exitCode }) => ({ hook, sessionId, file, findings, exitCode })),
    [
      { hook: "ast-grep-scan", sessionId: "s1", file: "clean.ts", findings: [], exitCode: 2 },
      {
        hook: "ast-grep-scan",
        sessionId: "s1",
        file: "price.tsx",
        findings: [{ rule: "no-comments-tsx", text: "// tax" }],
        exitCode: 2,
      },
    ],
  );
  assert.equal(new Set(kept.map(({ runId }) => runId)).size, 1);
});

test("the kept log says what was run and which rules were checked (FR-007)", (t) => {
  const dir = makeFixture(t);
  change(dir, "clean.ts", CLEAN);
  change(dir, "price.tsx", COMMENT);
  endTurn(dir);
  const [first, second] = keptScans(dir);
  assert.match(first.log, /^\$ npx .* ast-grep scan .*--config \.claude\/ast-grep\/sgconfig\.yml clean\.ts price\.tsx\n/);
  assert.match(first.log, /\n1 rule checked in 1 Tsx file:\n✗ no-comments-tsx: No comments in generated code\.\n/);
  assert.match(first.log, /\n1 rule checked in 1 TypeScript file:\n✓ no-comments: No comments in generated code\.\n/);
  assert.match(first.log, /\n2 files scanned:\n✓ clean\.ts\n✗ price\.tsx: 1 violation\n/);
  assert.match(first.log, /\nerror\[no-comments-tsx\][\s\S]*1 │ \/\/ tax\n\n1 violation in 2 files\. Took [\d.]+ s\.$/);
  assert.equal(second.log, undefined);
});

test("the agent gets the violations, and a file that is still broken is scanned again (BR-020)", (t) => {
  const dir = makeFixture(t);
  const price = change(dir, "price.ts", COMMENT);
  const { status, stderr } = endTurn(dir);
  assert.equal(status, 2);
  assert.ok(stderr.startsWith(`ast-grep findings for ${price}:\nerror[no-comments]`));
  change(dir, "other.ts", CLEAN);
  assert.equal(endTurn(dir, { isRepeated: true }).status, 2);
  change(dir, "price.ts", CLEAN);
  assert.deepEqual(endTurn(dir, { isRepeated: true }), nothing);
  assert.deepEqual(keptScans(dir).map(({ file, findings }) => [file, findings.length]), [
    ["price.ts", 1],
    ["other.ts", 0],
    ["price.ts", 1],
    ["price.ts", 0],
  ]);
});

test("a turn without new code changes ends without a scan, so that the agent can always stop", (t) => {
  const dir = makeFixture(t);
  assert.deepEqual(endTurn(dir), nothing);
  change(dir, "notes.md", "// not code");
  assert.deepEqual(endTurn(dir), nothing);
  change(dir, "price.ts", COMMENT);
  assert.equal(endTurn(dir).status, 2);
  assert.deepEqual(endTurn(dir, { isRepeated: true }), nothing);
  assert.equal(keptScans(dir).length, 1);
});

test("a change that was not scanned, such as in an interrupted turn, is scanned at the end of the next", (t) => {
  const dir = makeFixture(t);
  change(dir, "first.ts", CLEAN);
  endTurn(dir);
  change(dir, "interrupted.ts", CLEAN);
  rmSync(change(dir, "gone.ts", CLEAN));
  change(dir, "next.ts", CLEAN);
  endTurn(dir);
  assert.deepEqual(keptScans(dir).map(({ file }) => file), ["first.ts", "interrupted.ts", "next.ts"]);
});

test("still reports the violation when the result cannot be kept, but does not keep the agent busy (TS-049)", (t) => {
  const dir = makeFixture(t);
  writeFileSync(join(dir, "blocked"), "a file in the place of the folder");
  change(dir, "price.ts", COMMENT);
  const env = { UNSHRIMP_FOLDER: join(dir, "blocked") };
  const { status, stderr } = endTurn(dir, { env });
  assert.equal(status, 2);
  assert.match(stderr, /could not be kept/);
  assert.match(stderr, /error\[no-comments\]/);
  assert.equal(endTurn(dir, { env, isRepeated: true }).status, 1);
});

test("keeps no result when the scan cannot run (TS-048, BR-021)", (t) => {
  const dir = makeFixture(t);
  writeFileSync(join(dir, ".claude", "ast-grep", "sgconfig.yml"), "ruleDirs: [missing]\n");
  change(dir, "price.ts", CLEAN);
  const { status, stderr } = endTurn(dir);
  assert.equal(status, 2);
  assert.match(stderr, /ast-grep-scan failed to run/);
  assert.equal(endTurn(dir, { isRepeated: true }).status, 1);
  assert.deepEqual(keptScans(dir), []);
});

test("removes results and logs after 30 days (TS-052, BR-024)", (t) => {
  const dir = makeFixture(t);
  const old = [31, 29].flatMap((days) =>
    ["scans/s0", "check-logs"].map((folder) => {
      const path = join(dir, "own", folder, `${days}.${folder === "check-logs" ? "txt" : "jsonl"}`);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, "{}");
      const time = Date.now() / 1000 - days * 86_400;
      utimesSync(path, time, time);
      return path;
    }),
  );
  change(dir, "clean.ts", CLEAN);
  endTurn(dir);
  assert.deepEqual(old.map((path) => existsSync(path)), [false, false, true, true]);
  assert.equal(keptScans(dir).length, 1);
});

test("does nothing when sgconfig.yml is missing", (t) => {
  const dir = makeFixture(t, { withSgconfig: false });
  change(dir, "sample.ts", COMMENT);
  assert.deepEqual(endTurn(dir), nothing);
});
