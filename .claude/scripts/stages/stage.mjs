import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { removeOld } from "../shared/own-folder.mjs";
import { PLACES_FILE, placesOf } from "../shared/repositories.mjs";
import { Git } from "./git.mjs";
import { Record } from "./record.mjs";
import { checkStructure, isApproved, runCommands, scanChanges } from "./run-checks.mjs";
import { lastReviewerMessage, sessionId } from "./session.mjs";

const USAGE = `node .claude/scripts/stages/stage.mjs <command>

start   --feature <feature> --name <name> (--document <name>... | --repository <name>) [--from <document>...] [--ad-hoc]
turn    --title <what you did> [--request <what the reviewer has to do now>]
check
review
finish  [--title <what you did>]

Add --feature <feature> if several features have an ongoing stage.`;

const REVIEWED = "Reviewed";
const APPROVED = "Approved";
const text = { type: "string" };
const texts = { type: "string", multiple: true, default: [] };
const own = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const projectDir = resolve(process.env.CLAUDE_PROJECT_DIR || own);

const commands = { start, turn, check, review, finish };

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      feature: text,
      name: text,
      repository: text,
      title: text,
      request: text,
      document: texts,
      from: texts,
      "ad-hoc": { type: "boolean", default: false },
    },
  });
  const command = Object.hasOwn(commands, positionals[0] ?? "") && positionals.length === 1 && commands[positionals[0]];
  if (!command) fail(USAGE);
  await command(values);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

function start({ feature, name, repository = basename(projectDir), document: documents, from, "ad-hoc": isAdHoc }) {
  if (!feature || !name) fail(USAGE);
  const record = new Record(projectDir, feature);
  if (record.ongoing) fail(`The stage "${record.ongoing.name}" is still ongoing. Finish it first.`);
  const isDocument = documents.length > 0;
  if (isDocument && repository !== basename(projectDir)) fail("Documents belong to this repository. Leave out --repository.");
  const names = isDocument ? ["Structure", APPROVED] : ["ast-grep", ...Object.keys(commandsOf(repository)), REVIEWED];
  const stage = {
    id: `${feature}-${record.data.stages.length + 1}`,
    name,
    isAdHoc,
    status: "ongoing",
    repository,
    ...(isDocument && { scope: `docs/${feature}`, documents }),
    startedFrom: from,
    startedAt: new Date().toISOString(),
    checks: names.map((check) => ({ name: check, result: [REVIEWED, APPROVED].includes(check) ? "waiting" : "not-run" })),
    sessions: [sessionId()],
    commits: { before: gitOf(repository).head() },
  };
  record.add(stage);
  record.save();
  console.log(`Started "${name}" (${stage.id}) at commit ${stage.commits.before.slice(0, 7)}.`);
}

function turn({ feature, title, request }) {
  if (!title) fail(USAGE);
  const { record, stage } = ongoing(feature);
  record.save();
  mark(stage, title, request);
}

async function check({ feature }) {
  const { record, stage } = ongoing(feature);
  const git = gitOf(stage.repository);
  const tree = git.fingerprint(stage.scope);
  const session = sessionId();
  removeOld();
  const results = await Promise.all(
    stage.checks.map(async ({ name }) => {
      if (name === APPROVED || name === REVIEWED) return undefined;
      if (name === "Structure") return checkStructure(projectDir, stage);
      if (name === "ast-grep") return scanChanges(projectDir, git, stage, session);
      const lines = commandsOf(stage.repository)[name] ?? fail(`.claude/checks.json has no commands for "${name}".`);
      return runCommands(git.folder, lines, `${stage.id}-${name.toLowerCase().replace(/\W+/g, "-")}`);
    }),
  );
  results.forEach((result, index) => {
    const { name } = stage.checks[index];
    if (result) stage.checks[index] = { name, result: result.isPassed ? "passed" : "failed", tree };
  });
  if (stage.documents) judgeApproval(stage, tree, session);
  record.save();
  stage.checks.forEach(({ name, result }, index) => {
    const { summary, output, log } = results[index] ?? {};
    console.log(`${name}: ${result}${summary ? ` (${summary})` : ""}${log ? `, log: ${log}` : ""}`);
    if (result === "failed" && output) console.log(output);
  });
  if (stage.checks.some(({ result }) => result === "failed")) process.exitCode = 1;
}

function review({ feature }) {
  const { record, stage } = ongoing(feature);
  if (stage.documents) fail("A document is reviewed by its status. Run check after it became approved.");
  const session = sessionId();
  stage.review = { sessionId: session, turnId: lastReviewerMessage(session) };
  setCheck(stage, REVIEWED, { result: "passed", tree: gitOf(stage.repository).fingerprint(stage.scope) });
  record.save();
  console.log(`Recorded the review of "${stage.name}".`);
}

function finish({ feature, title }) {
  const { record, stage } = ongoing(feature);
  const git = gitOf(stage.repository);
  const uncommitted = git.uncommitted(stage.scope);
  const problems = [
    ...checkProblems(stage, git.fingerprint(stage.scope)),
    ...(uncommitted.length > 0 ? [`Not committed: ${uncommitted.join(", ")}.`] : []),
    ...(git.hasCommitSince(stage.commits.before, stage.scope) ? [] : ["No commit was made since the start of the stage."]),
  ];
  if (problems.length > 0) {
    record.save();
    fail([`"${stage.name}" cannot be finished:`, ...problems.map((problem) => `- ${problem}`)].join("\n"));
  }
  stage.status = "finished";
  stage.finishedAt = new Date().toISOString();
  stage.commits.after = git.head();
  record.save();
  console.log(`Finished "${stage.name}" at commit ${stage.commits.after.slice(0, 7)}. Commit stages/${basename(record.path)} on its own.`);
  if (title) mark(stage, title);
}

function checkProblems(stage, tree) {
  return stage.checks.flatMap(({ name, result, tree: checked }) => {
    const isReview = name === REVIEWED || name === APPROVED;
    if (result === "waiting" || (isReview && !stage.review)) {
      return [name === APPROVED ? "The review is missing: the document is not approved." : "The review is missing."];
    }
    if (result === "failed") return [`The check "${name}" failed.`];
    if (result === "not-run") return [`The check "${name}" did not run yet.`];
    if (checked !== tree) {
      return [`Files changed after "${name}". ${name === REVIEWED ? "They have to be reviewed again." : "Run check again."}`];
    }
    return [];
  });
}

function judgeApproval(stage, tree, session) {
  if (!isApproved(projectDir, stage)) {
    delete stage.review;
    setCheck(stage, APPROVED, { result: "waiting" });
    return;
  }
  stage.review ??= { sessionId: session, turnId: lastReviewerMessage(session) };
  setCheck(stage, APPROVED, { result: "passed", tree });
}

function setCheck(stage, name, outcome) {
  stage.checks = stage.checks.map((each) => (each.name === name ? { name, ...outcome } : each));
}

function ongoing(feature) {
  const record = feature ? new Record(projectDir, feature) : Record.withOngoingStage(projectDir);
  const stage = record.ongoing ?? fail(`No stage of "${feature}" is ongoing. Start one first.`);
  const session = sessionId();
  if (!stage.sessions.includes(session)) stage.sessions.push(session);
  return { record, stage };
}

function mark({ id }, title, request) {
  console.log(`aiup-stage ${JSON.stringify({ stageId: id, title, request })}`);
}

function gitOf(repository) {
  const folder = placesOf(projectDir)[repository];
  if (!folder) fail(`The place of "${repository}" is not known. Add it to ${PLACES_FILE.replaceAll("\\", "/")}.`);
  return new Git(folder, resolve(folder) === projectDir);
}

function commandsOf(repository) {
  const file = join(projectDir, ".claude", "checks.json");
  const all = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  return all[repository] ?? fail(`.claude/checks.json has no checks for "${repository}".`);
}

function fail(message) {
  throw new Error(message);
}
