## AIUP routine
Every feature follows the AIUP routine. Each feature has its own folder docs/<feature>/ with exactly three documents: requirements.md, use-cases.md and test-scenarios.md. On each message a hook prints one line per unfinished feature with the status of its documents, the next step and any warnings. Follow that step and fix the warnings.
- Create each document from the template in .claude/skills/aiup-feature/templates/. Never rename, remove or reorder its headings.
- Each document has front matter with `status: draft | approved | finished`.
- Only the reviewer sets approved. Never approve your own work. When a document is draft, stop and ask for review.
- When a document's status turns approved, commit it right away with a semantic commit message (e.g. `docs: approve <feature> <document>`) instead of leaving it uncommitted.
- Requirements carry FR, NFR and C IDs. Use cases cite requirements by FR ID and hold the business rules (BR-001). Test scenarios cite the use case they cover and the business rule they prove.
- Park doubts under Open questions as `- [ ]` checkboxes instead of guessing. Mark answered ones `- [x]` with the answer.
- Set finished only when the code exists and the scenarios pass.
- Before starting a feature's implementation step (once all three documents are approved), propose a branch name off main and wait for the reviewer's go-ahead before creating it. Never implement directly on main or master, and never create or switch branches without that confirmation first.
- Never commit implementation code yourself. After finishing a layer, stop and show the reviewer the working slice, leaving it uncommitted; only the reviewer commits it, or explicitly tells you to, before the next layer starts. This is the opposite of docs, which you do commit once their status turns approved.
- A `PostToolUse` hook (`.claude/hooks/ast-grep-scan/`) automatically scans every `.ts`/`.tsx` file right after you write or edit it, using the rules in `.claude/ast-grep/`, and reports any violation back to you in the same turn. Fix what it reports before showing that layer to the reviewer. This only fires in a session where this repo's `.claude/settings.json` is loaded (i.e. a session rooted here) — it does nothing in a session opened directly in the implementation repo.
- Write commit messages with a semantic/conventional prefix (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`) describing the kind of change.
- If the hook line is missing, read the status of the three documents yourself before continuing.
