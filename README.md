# AIUP

## Description

A lightweight AIUP routine template: a feature skill, a status hook, and reference skills archived from the AI Unified Process marketplace.

## How to use

1. Copy this folder as the starting point for a new project, or as a sidecar `<project>-aiup` folder next to an existing code repository, and start your Claude Code session from here, so the skills under `.claude/` autoload.
2. Point prompts at the code repository's path explicitly — the routine, specs and hook live in this folder; the implementation can live anywhere.
3. Ask for a feature (e.g. "develop a feature called checkout") to trigger the `aiup-feature` skill. It walks through one document at a time, stopping for your review after each draft:
   - `docs/<feature>/requirements.md`
   - `docs/<feature>/use-cases.md`
   - `docs/<feature>/test-scenarios.md`
4. Approve each document yourself by changing its front matter `status: draft` to `status: approved` — the agent never approves its own work, unless explicitly instructed by the reviewer.
5. Once all three are approved, the agent implements one layer at a time (contract, service, persistence, presentation), stopping for review after each layer, then sets all three documents to `finished` once the scenarios pass.
6. A hook (`.claude/hooks/aiup-status/aiup-status.mjs`, registered in `.claude/settings.json`) reruns on every message and reports the current status, the next step, and any structural warnings, so the agent can't drift from the routine over a long conversation.
7. A `PostToolUse` hook (`.claude/hooks/ast-grep-scan/`) scans every `.ts`/`.tsx` file right after it's written or edited, using the rules in `.claude/ast-grep/`, and reports violations back in the same turn.

## Code sensors

ast-grep rules live in `.claude/ast-grep/rules/`, one YAML file per rule, with `sgconfig.yml` pointing at that folder. To add a rule: drop a new `<id>.yml` next to it, and a colocated `<id>.test.mjs` that exercises it directly via `ast-grep scan`, independent of the hook (see `no-comments.test.mjs`). The hook itself (`.claude/hooks/ast-grep-scan/`) needs no changes — it runs whatever's configured. Like the status hook, this only fires in a session where this repo's `.claude/settings.json` is loaded.
