import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export function sessionId() {
  const id = process.env.CLAUDE_CODE_SESSION_ID;
  if (!id) throw new Error("No session found. Run this script from a Claude Code session.");
  return id;
}

export function lastReviewerMessage(id) {
  const lines = readFileSync(fileOf(id), "utf8").split("\n");
  for (const line of lines.reverse()) {
    if (!line.includes('"human"')) continue;
    const entry = parse(line);
    if (entry?.origin?.kind === "human" && entry.type === "user" && !entry.isMeta && !entry.isSidechain) return entry.uuid;
    const { type, origin, isMeta, source_uuid: source } = entry?.attachment ?? {};
    if (type === "queued_command" && origin?.kind === "human" && !isMeta) return source ?? entry.uuid;
  }
  throw new Error("No message of the reviewer was found in this session.");
}

function fileOf(id) {
  const projects = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude"), "projects");
  const folders = existsSync(projects) ? readdirSync(projects) : [];
  const path = folders.map((name) => join(projects, name, `${id}.jsonl`)).find((each) => existsSync(each));
  if (!path) throw new Error(`The file of session ${id} was not found.`);
  return path;
}

function parse(line) {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}
