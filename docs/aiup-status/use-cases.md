---
feature: aiup-status
status: finished
---

# Use cases: AIUP status hook

## UC-001 Agent reads the routine state before continuing

### Actor
Agent

### Goal
Know which feature is open, which document is next, and any warnings, without reading files directly.

### Covers
FR-001, FR-002, FR-008, FR-009

### Preconditions
- The hook is registered in .claude/settings.json.

### Main flow
1. The reviewer or agent sends a message.
2. The UserPromptSubmit hook runs aiup-status.mjs with the working directory as its cwd.
3. The script scans docs/ for feature folders and determines each document's status.
4. The script prints one line per open feature (or the no-open-feature line) naming the next step and any warnings.
5. The agent reads that line and acts on the stated next step.

### Alternative flows
- 2a. The docs/ directory does not exist at all: the script reports a distinct warning naming that docs/ itself is missing, instead of the plain idle message.
- 2b. The docs/ directory exists but contains no open feature (empty, or every feature finished): the script reports the plain idle message, unchanged from before.

### Postconditions
- The agent's next action matches the stated next step.

### Business rules
- BR-001: The report always names exactly one next step per open feature, drawn from the first non-finished document in requirements, use-cases, test-scenarios order. Rationale: ambiguity about "what's next" is what lets an agent drift.
- BR-002: A feature is excluded from the report once all three documents are status finished. Rationale: keeps the report limited to what needs attention.
- BR-003: A missing docs/ directory and an empty-but-present docs/ directory produce different messages; only the latter is the plain "No open feature" idle state. Rationale: a missing directory may mean the routine was never set up for this working directory, not that there is simply nothing to do.

## UC-002 Script flags a document that has drifted from its template

### Actor
Agent

### Goal
Catch a document whose structure no longer matches its template before it causes downstream confusion.

### Covers
FR-003, FR-004, FR-005

### Preconditions
- A document exists under docs/<feature>/.
- Its corresponding template exists under .claude/skills/aiup-feature/templates/.

### Main flow
1. The agent edits or generates a document.
2. The script compares every non-placeholder heading in the template, in order, against the document's headings.
3. If a heading is missing, renamed, or appears out of order, the script warns naming that heading.
4. If the document's headings don't end with "## Open questions", the script warns.
5. For use-cases.md and test-scenarios.md, the script also checks each UC- or TS- numbered block for its required sub-headings and warns on any block missing one.

### Alternative flows
- 2a. The template file itself is missing: the script warns that the template is missing instead of comparing headings.

### Postconditions
- Every structural warning is listed by name in the report line for that feature.

### Business rules
- BR-004: A heading is "fixed" (checked) only if it contains no `<placeholder>` in the template; placeholder headings like "### FR-001 <short title>" are instance-specific and are not checked for exact text. Rationale: structural validation should not fight actual content, which is expected to vary.
- BR-005: A heading can be reported as "missing or misplaced" even when present, if it appears before an earlier required heading. Rationale: detects reordering, not just absence.

## UC-003 Script escalates on unanswered open questions once a document is approved

### Actor
Reviewer

### Goal
Be warned if a document gets approved while an open question is still unresolved.

### Covers
FR-006

### Preconditions
- A document has a "## Open questions" section with at least one unanswered `- [ ]` item.

### Main flow
1. The reviewer sets the document's status to approved (or finished) while an item under Open questions is still `- [ ]`.
2. The script counts the unanswered items.
3. The script reports them with the stronger wording ("approved/finished with N unanswered open question(s)") rather than the draft wording.

### Alternative flows
- None.

### Postconditions
- The escalated warning appears in the next report line for that feature.

### Business rules
- BR-006: While status is draft, the same count is reported as "to answer before approval," not as an error. Rationale: a draft is allowed open questions; an approved document should not have ignored ones.

## UC-004 Finished feature drops out of the report

### Actor
Agent

### Goal
Stop seeing a feature in the hook's report once it no longer needs attention.

### Covers
FR-007

### Preconditions
- requirements.md, use-cases.md and test-scenarios.md are all status: finished.

### Main flow
1. The script computes each document's status for the feature.
2. All three are finished.
3. The script excludes that feature entirely from the printed report, even though its warnings were still computed internally.

### Alternative flows
- None.

### Postconditions
- The feature produces no line and no visible warnings, even if some would otherwise apply.

### Business rules
- BR-007: Exclusion requires all three documents in the finished state; two finished and one approved still counts as open. Rationale: "no longer needs attention" is defined strictly, not by majority.

## Open questions

- [x] Business rule IDs (BR-001...) are numbered globally across this document rather than restarting per use case. Is that the convention to keep for every feature's use-cases.md, or should numbering restart at BR-001 within each UC? — Global numbering, confirmed as the convention.
