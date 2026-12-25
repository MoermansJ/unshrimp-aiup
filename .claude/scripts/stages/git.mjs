import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const RECORDS = "stages/";

export class Git {
  constructor(folder, holdsRecords) {
    this.folder = folder;
    this.isWork = (path) => !(holdsRecords && path.startsWith(RECORDS));
  }

  run(args, env = {}) {
    return execFileSync("git", ["-c", "core.quotePath=false", ...args], {
      cwd: this.folder,
      encoding: "utf8",
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", ...env },
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 256 * 1024 * 1024,
      windowsHide: true,
    });
  }

  head() {
    return this.run(["rev-parse", "HEAD"]).trim();
  }

  uncommitted(scope) {
    const output = this.run(["status", "--porcelain", "-z", "--no-renames", "--untracked-files=all", "--", `:/${scope ?? ""}`]);
    return split(output).map((line) => line.slice(3)).filter(this.isWork);
  }

  changedSince(commit) {
    const changed = split(this.run(["diff", "--name-only", "-z", "--no-renames", "--diff-filter=d", commit, "--", ":/"]));
    const added = split(this.run(["ls-files", "--others", "--exclude-standard", "-z", "--full-name", "--", ":/"]));
    return [...new Set([...changed, ...added])].filter(this.isWork).filter((path) => existsSync(join(this.folder, path)));
  }

  hasCommitSince(commit, scope) {
    return this.run(["rev-list", "--max-count=1", `${commit}..HEAD`, "--", `:/${scope ?? ""}`]).trim() !== "";
  }

  fingerprint(scope) {
    const scratch = mkdtempSync(join(tmpdir(), "aiup-git-"));
    try {
      const paths = this.run(["rev-parse", "--git-path", "index", "--git-path", "objects"]).trim().split(/\r?\n/);
      const [index, objects] = paths.map((path) => resolve(this.folder, path));
      const env = { GIT_INDEX_FILE: join(scratch, "index"), GIT_OBJECT_DIRECTORY: join(scratch, "objects") };
      mkdirSync(env.GIT_OBJECT_DIRECTORY);
      if (existsSync(index)) copyFileSync(index, env.GIT_INDEX_FILE);
      else this.run(["read-tree", "HEAD"], { ...env, GIT_ALTERNATE_OBJECT_DIRECTORIES: objects });
      this.run(["add", "--all", "--", ":/"], env);
      const files = split(this.run(["ls-files", "--stage", "-z", "--full-name", "--", `:/${scope ?? ""}`], env));
      const kept = files.filter((file) => this.isWork(file.split("\t")[1]));
      return createHash("sha256").update(kept.sort().join("\n")).digest("hex");
    } finally {
      rmSync(scratch, { recursive: true, force: true, maxRetries: 3 });
    }
  }
}

const split = (output) => output.split("\0").filter(Boolean);
