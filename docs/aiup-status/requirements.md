---
feature: aiup-status
status: finished
---

# Requirements: AIUP status hook

## Functional requirements

### FR-001 Report each open feature's document status
As a reviewer, I want one line per unfinished feature showing the status (draft, approved or finished) of its requirements, use-cases and test-scenarios documents, so that I can tell where any feature stands without opening its files.
Rationale: the agent must not have to guess, or the reviewer to check manually, which step a feature is on.

### FR-002 Report when no feature is open, and warn separately if docs/ itself is missing
As a reviewer, I want a plain idle message when the docs/ directory exists but has no unfinished feature, and a distinct warning when docs/ does not exist at all, so that a missing directory — wrong working directory, an accidental delete, a routine that was never set up here — is caught instead of looking identical to a deliberately empty, idle project.
Rationale: answers "are we in a process at all," not just "where in it"; treating a missing directory the same as "nothing to do" would hide the case where the routine itself isn't even wired up for this working directory.

### FR-003 Validate document structure against its template
As a reviewer, I want each document checked against the fixed headings of its template, so that a document that drifted from the template (a renamed, removed, reordered or duplicated heading) is caught instead of silently accepted.
Rationale: downstream tooling and the agent itself rely on headings staying exactly as the template defines them.

### FR-004 Require "Open questions" as the last section
As a reviewer, I want a warning when a document's last heading is not "## Open questions", so that doubts are never buried mid-document where they get missed.
Rationale: open questions must stay the one predictable place to look for outstanding doubts.

### FR-005 Validate repeated blocks in use-cases and test-scenarios
As a reviewer, I want each UC- or TS- numbered block checked for its required sub-headings, so that an incomplete use case or scenario is flagged rather than passed over.
Rationale: use cases and test scenarios repeat a block structure per item; one incomplete block should not hide among complete ones.

### FR-006 Warn about unanswered open questions, more strongly once approved
As a reviewer, I want a count of unanswered open questions (`- [ ]`) in every document, with a stronger message once that document's status is no longer draft, so that approving a document with unresolved doubts is visible rather than silent.
Rationale: a draft is expected to still have open questions; an approved document should not.

### FR-007 Drop fully finished features from the report
As a reviewer, I want a feature left out of the report once all three of its documents are finished, so that the report only ever shows what still needs attention.
Rationale: a growing list of finished features would bury the ones that matter.

### FR-008 Tell the agent the next concrete step
As an agent, I want the report to name the next action (generate a missing document, wait for review of a draft, or implement until finished), so that I always know what to do next instead of inferring it.
Rationale: removes any ambiguity about what "continue" means at any point in the routine.

### FR-009 Run automatically before every message
As a reviewer, I want this report regenerated and injected into the agent's context on every message, so that the agent cannot drift from the routine over a long conversation.
Rationale: an instruction stated once at session start can get diluted over a long conversation; a hook re-states the live status every turn instead.

## Non-functional requirements

### NFR-001 No external dependencies
The script uses only Node's built-in `node:fs` module and runs with a bare `node` invocation, no package install step.
Rationale: it runs as a hook before every message; it must never fail or stall because a dependency is missing.

### NFR-002 Templates are the single source of truth
The script reads the required headings from the template files themselves rather than a separate hardcoded list, so that editing a template automatically changes what gets validated.
Rationale: keeping two copies of the same structure (template and validator) in sync by hand would drift.

## Constraints

### C-001 Never blocks, only warns
The script always exits 0 and never halts the agent or the hook pipeline; it only prints warnings.
Rationale: the reviewer, not the script, is the approval gate. The script nags; it does not enforce.

### C-002 Status is restricted to three values
A document's status must be exactly one of `draft`, `approved` or `finished`; anything else is reported as invalid.
Rationale: the routine's logic (what counts as "open," what the next step is) depends on there being no other states.

## Glossary

- **Feature**: a folder under `docs/` containing exactly three documents: `requirements.md`, `use-cases.md`, `test-scenarios.md`.
- **Open feature**: a feature where at least one of its three documents is not yet `finished`.
- **Open question**: an unanswered checkbox (`- [ ]`) under a document's "## Open questions" section.
- **Template heading**: a heading in a template file that contains no `<placeholder>`, i.e. one that must appear unchanged in every real document.

## Open questions

- [x] Should the same check also run on a Stop hook, so drift within a single long turn (many tool calls between user messages) is caught before the turn ends, not just at the start of the next one? — No. UserPromptSubmit alone is in scope for this feature.
