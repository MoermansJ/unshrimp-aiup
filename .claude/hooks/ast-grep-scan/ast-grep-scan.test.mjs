import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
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

function makeFixture({ withSgconfig = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "ast-grep-scan-test-"));
  if (withSgconfig) {
    cpSync(astGrepDir, join(dir, ".claude", "ast-grep"), { recursive: true });
  }
  return dir;
}

function writeSource(dir, name, content) {
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
}

function runHook(projectDir, filePath, { cwd = projectDir, env = {} } = {}) {
  return execFileSync("node", [scriptPath], {
    cwd,
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir, UNSHRIMP_FOLDER: join(projectDir, "own"), ...env },
    input: JSON.stringify({ session_id: "s1", tool_use_id: "step1", tool_input: { file_path: filePath } }),
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
}

function keptScans(dir) {
  const folder = join(dir, "own", "scans", "s1");
  const names = existsSync(folder) ? readdirSync(folder) : [];
  return names.flatMap((name) => readFileSync(join(folder, name), "utf8").trim().split("\n")).map((line) => JSON.parse(line));
}

test("keeps the result of every scan, also of a clean file and from another folder (TS-051, BR-021, BR-022)", () => {
  const dir = makeFixture();
  mkdirSync(join(dir, "docs"));
  runHook(dir, writeSource(dir, "clean.ts", "export const x = 1;\n"), { cwd: join(dir, "docs") });
  assert.throws(() => runHook(dir, writeSource(dir, "price.tsx", "// tax\nexport const x = 1;\n")));
  assert.deepEqual(
    keptScans(dir).map(({ hook, sessionId, stepId, file, findings }) => ({ hook, sessionId, stepId, file, findings })),
    [
      { hook: "ast-grep-scan", sessionId: "s1", stepId: "step1", file: "clean.ts", findings: [] },
      {
        hook: "ast-grep-scan",
        sessionId: "s1",
        stepId: "step1",
        file: "price.tsx",
        findings: [{ rule: "no-comments-tsx", text: "// tax" }],
      },
    ],
  );
  assert.match(keptScans(dir)[1].log, /1 │ \/\/ tax/);
  rmSync(dir, { recursive: true, force: true });
});

test("still reports the violation when the result cannot be kept (TS-049)", () => {
  const dir = makeFixture();
  const blocked = writeSource(dir, "blocked", "a file in the place of the folder");
  const file = writeSource(dir, "price.ts", "// tax\n");
  assert.throws(() => runHook(dir, file, { env: { UNSHRIMP_FOLDER: blocked } }), (error) => {
    assert.equal(error.status, 2);
    assert.match(error.stderr, /could not be kept/);
    assert.match(error.stderr, /error\[no-comments\]/);
    return true;
  });
  rmSync(dir, { recursive: true, force: true });
});

test("keeps no result when the scan cannot run (TS-048, BR-021)", () => {
  const dir = makeFixture();
  writeFileSync(join(dir, ".claude", "ast-grep", "sgconfig.yml"), "ruleDirs: [missing]\n");
  const file = writeSource(dir, "price.ts", "export const x = 1;\n");
  assert.throws(() => runHook(dir, file), (error) => {
    assert.match(error.stderr, /ast-grep-scan failed to run/);
    return true;
  });
  assert.deepEqual(keptScans(dir), []);
  rmSync(dir, { recursive: true, force: true });
});

test("removes results and logs after 30 days (TS-052, BR-024)", () => {
  const dir = makeFixture();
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
  runHook(dir, writeSource(dir, "clean.ts", "export const x = 1;\n"));
  assert.deepEqual(old.map((path) => existsSync(path)), [false, false, true, true]);
  assert.equal(keptScans(dir).length, 1);
  rmSync(dir, { recursive: true, force: true });
});

test("skips a non-.ts file silently, regardless of its content", () => {
  const dir = makeFixture();
  const file = writeSource(dir, "notes.md", "// looks like a comment but isn't TS");
  const out = runHook(dir, file);
  assert.equal(out, "");
  rmSync(dir, { recursive: true, force: true });
});

test("skips a .ts file silently when sgconfig.yml is missing", () => {
  const dir = makeFixture({ withSgconfig: false });
  const file = writeSource(dir, "sample.ts", "// a comment\nexport const x = 1;\n");
  const out = runHook(dir, file);
  assert.equal(out, "");
  rmSync(dir, { recursive: true, force: true });
});

test("passes a .ts file silently when the configured rules find nothing", () => {
  const dir = makeFixture();
  const file = writeSource(dir, "clean.ts", "export const x = 1;\n");
  const out = runHook(dir, file);
  assert.equal(out, "");
  rmSync(dir, { recursive: true, force: true });
});

test("surfaces a configured rule's findings via stderr + exit 2, in the same turn", () => {
  const dir = makeFixture();
  const file = writeSource(dir, "sample.ts", "// a line comment\nexport const x = 1;\n");
  assert.throws(() => runHook(dir, file), (error) => {
    assert.equal(error.status, 2);
    assert.ok(error.stderr.startsWith(`ast-grep findings for ${file}:`));
    return true;
  });
  rmSync(dir, { recursive: true, force: true });
});
