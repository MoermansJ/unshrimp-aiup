import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const astGrepDir = join(here, "..");

function makeFixture() {
  const dir = mkdtempSync(join(tmpdir(), "no-comments-rule-test-"));
  cpSync(astGrepDir, join(dir, "ast-grep"), { recursive: true });
  return dir;
}

function scan(dir, fileName, content) {
  const filePath = join(dir, fileName);
  writeFileSync(filePath, content);
  const sgconfig = join(dir, "ast-grep", "sgconfig.yml");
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
    execSync(command, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { status: 0, output: "" };
  } catch (error) {
    return { status: error.status, output: `${error.stdout ?? ""}${error.stderr ?? ""}` };
  }
}

test("flags a // line comment", () => {
  const dir = makeFixture();
  const result = scan(dir, "sample.ts", "// a line comment\nexport const x = 1;\n");
  assert.equal(result.status, 1);
  assert.match(result.output, /no-comments/);
  rmSync(dir, { recursive: true, force: true });
});

test("flags a /* */ block comment", () => {
  const dir = makeFixture();
  const result = scan(dir, "sample.ts", "/* a block comment */\nexport const x = 1;\n");
  assert.equal(result.status, 1);
  assert.match(result.output, /no-comments/);
  rmSync(dir, { recursive: true, force: true });
});

test("flags a /** */ JSDoc comment", () => {
  const dir = makeFixture();
  const result = scan(dir, "sample.ts", "/**\n * a jsdoc comment\n */\nexport const x = 1;\n");
  assert.equal(result.status, 1);
  assert.match(result.output, /no-comments/);
  rmSync(dir, { recursive: true, force: true });
});

test("flags a comment in a .tsx file, also inside the markup (TS-047)", () => {
  const dir = makeFixture();
  const result = scan(dir, "button.tsx", "export const Button = () => <p>{/* later */}</p>;\n");
  assert.equal(result.status, 1);
  assert.match(result.output, /no-comments/);
  rmSync(dir, { recursive: true, force: true });
});

test("passes a .tsx file with no comments at all", () => {
  const dir = makeFixture();
  const result = scan(dir, "clean.tsx", 'export const Link = () => <a href="https://example.com">{"// text"}</a>;\n');
  assert.equal(result.status, 0);
  rmSync(dir, { recursive: true, force: true });
});

test("passes a file with no comments at all", () => {
  const dir = makeFixture();
  const result = scan(dir, "clean.ts", "export const x = 1;\n");
  assert.equal(result.status, 0);
  assert.equal(result.output, "");
  rmSync(dir, { recursive: true, force: true });
});

test("is not fooled by // inside a string literal", () => {
  const dir = makeFixture();
  const result = scan(dir, "clean.ts", 'const url = "https://example.com";\n');
  assert.equal(result.status, 0);
  assert.equal(result.output, "");
  rmSync(dir, { recursive: true, force: true });
});
