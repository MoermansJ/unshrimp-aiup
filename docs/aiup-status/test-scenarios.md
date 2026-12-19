---
feature: aiup-status
status: finished
---

# Test scenarios: AIUP status hook

## TS-001 Next step points at the first non-finished document

### Covers
UC-001, main flow

### Proves
BR-001

### Scenario
- Given docs/billing/ where requirements.md is status: finished, use-cases.md is status: draft, and test-scenarios.md does not exist
- When the hook runs aiup-status.mjs
- Then the line for billing reads "requirements finished, use-cases draft, test-scenarios missing" and its Next field is "docs/billing/use-cases.md is draft. Ask the reviewer to review and approve it. Do not continue." — not anything about test-scenarios.md

## TS-002 A missing docs/ directory is reported as a distinct warning

### Covers
UC-001, alternative flow 2a

### Proves
BR-003

### Scenario
- Given no docs/ directory exists anywhere under the working directory
- When the hook runs aiup-status.mjs
- Then the output is exactly "AIUP routine. WARNING: docs/ does not exist in this working directory. If a feature should be in progress, check that the session is in the right folder. To start one, create docs/<feature>/ and begin with requirements.md." — not the plain idle message

## TS-003 A fully finished feature is excluded from the report

### Covers
UC-001, main flow

### Proves
BR-002

### Scenario
- Given docs/billing/ is the only feature folder, and requirements.md, use-cases.md and test-scenarios.md are all status: finished
- When the hook runs aiup-status.mjs
- Then "billing" does not appear anywhere in the output, and the output is the plain "AIUP routine. No open feature. When asked for one, create docs/<feature>/ and start with requirements.md." idle message

## TS-004 An empty-but-present docs/ directory reports the plain idle message, not the missing-directory warning

### Covers
UC-001, alternative flow 2b

### Proves
BR-003

### Scenario
- Given a docs/ directory exists but contains no feature subfolders at all
- When the hook runs aiup-status.mjs
- Then the output is exactly "AIUP routine. No open feature. When asked for one, create docs/<feature>/ and start with requirements.md." — the same message as TS-003, and distinct from TS-002's missing-directory warning

## TS-005 A missing template heading is named in the warning

### Covers
UC-002, main flow

### Proves
BR-004

### Scenario
- Given docs/billing/requirements.md is a copy of the template with the entire "## Non-functional requirements" section deleted
- When the hook runs aiup-status.mjs
- Then the warnings for billing include: requirements: missing or misplaced "## Non-functional requirements"

## TS-006 Headings present but out of order are flagged

### Covers
UC-002, main flow

### Proves
BR-005

### Scenario
- Given docs/billing/requirements.md is a copy of the template with the "## Constraints" and "## Glossary" sections swapped
- When the hook runs aiup-status.mjs
- Then the warnings for billing include a "missing or misplaced" warning naming "## Constraints" or "## Glossary"

## TS-007 A missing template file is reported instead of a heading diff

### Covers
UC-002, alternative flow 2a

### Proves
UC-002 alternative flow 2a: the script degrades to a clear warning rather than crashing or comparing against nothing

### Scenario
- Given .claude/skills/aiup-feature/templates/use-cases.md has been deleted, while docs/billing/use-cases.md still exists
- When the hook runs aiup-status.mjs
- Then the warnings for billing include: use-cases: template file is missing

## TS-008 Unanswered open questions escalate once a document is approved

### Covers
UC-003, main flow

### Proves
BR-006

### Scenario
- Given docs/billing/requirements.md has status: approved and one unanswered "- [ ]" item under "## Open questions"
- When the hook runs aiup-status.mjs
- Then the warning reads: requirements: approved with 1 unanswered open question(s)

## TS-009 The same unanswered count reads differently while still draft

### Covers
UC-003, main flow

### Proves
BR-006

### Scenario
- Given docs/billing/requirements.md has status: draft and one unanswered "- [ ]" item under "## Open questions"
- When the hook runs aiup-status.mjs
- Then the warning reads: requirements: 1 open question(s) to answer before approval — the non-escalated wording

## TS-010 Two finished documents and one not still counts as open

### Covers
UC-004, main flow

### Proves
BR-007

### Scenario
- Given docs/billing/ has requirements.md and use-cases.md at status: finished, and test-scenarios.md at status: approved
- When the hook runs aiup-status.mjs
- Then "billing" still appears in the report, with Next: "Implement until the scenarios pass, then set all three documents to finished."

## Open questions
