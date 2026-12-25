import { readFileSync } from "node:fs";

const CHANGE = /"name":"(Write|Edit)"/;
const TOOLS = ["Write", "Edit"];

export function changedFiles(transcriptPath, readUntil) {
  const files = new Set();
  let newest = readUntil;
  for (const line of readFileSync(transcriptPath, "utf8").split("\n")) {
    if (!CHANGE.test(line)) continue;
    const { time, paths } = changesIn(line);
    if (paths.length === 0 || !(time > readUntil)) continue;
    paths.forEach((path) => files.add(path));
    newest = Math.max(newest, time);
  }
  return { files: [...files], readUntil: newest };
}

function changesIn(line) {
  try {
    const { type, timestamp, message } = JSON.parse(line);
    const blocks = type === "assistant" && Array.isArray(message?.content) ? message.content : [];
    const calls = blocks.filter((block) => block.type === "tool_use" && TOOLS.includes(block.name));
    return { time: Date.parse(timestamp), paths: calls.map(({ input }) => input?.file_path).filter(Boolean) };
  } catch {
    return { time: 0, paths: [] };
  }
}
