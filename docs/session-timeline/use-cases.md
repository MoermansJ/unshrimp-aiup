---
feature: session-timeline
status: approved
---

# Use cases: Session timeline — look back at how a feature was built, stage by stage

## UC-001 Look at the stages of a feature

### Actor
Reviewer

### Goal
See where a feature stands and whether each stage can be trusted.

### Covers
FR-001, FR-002, FR-003, FR-004, FR-012, FR-015

### Preconditions
- The server is running and was started from the AIUP repository.

### Main flow
1. The reviewer chooses Stages in the switch at the top of the sidebar.
2. The page shows the feature that was worked on last: its name, how many stages are done and ongoing, and its stages in the order they happened.
3. Each stage shows its name, its number of turns, its violations if there are any, and whether it is finished, ongoing or needs the reviewer.
4. The page selects the ongoing stage, or the last stage if all are finished.
5. The page shows the header of that stage: name, status, checks with their result, number of turns and violations, repository, range of commits and the documents it started from. Its turns appear below it (UC-002).
6. The reviewer selects another stage, and the page shows that one instead.

### Alternative flows
- 1a. Claude is working or a command is running in the open session: it goes on, and choosing CLI shows the session as it is by then, including text that was being typed.
- 2a. No feature has a record: the page says that there are no stages yet.
- 2b. Several features have a record: the reviewer can choose another feature from a menu on the name.
- 2c. The record cannot be read: the page says so and names the file. Other features can still be chosen.
- 3a. The stage was added outside the documents and planned layers: it has the label "ad hoc".
- 5a. A check failed, did not run yet, or is out of date because files changed after it: the header shows this at that check, and the stage is ongoing.
- 5b. The location of the source repository is not known on this computer: the header says so, and everything that does not need that repository is still shown.
- 6a. The agent goes on working while the page is open: new stages, turns, steps and results appear by themselves. The selected stage and everything the reviewer opened stay as they are.

### Postconditions
- Nothing changed in the record, the sessions or either repository.
- The session that was open is still open.

### Business rules
- BR-001: Names, number and order of the stages come only from the record. Rationale: C-004, the routine can change.
- BR-002: A stage is shown as finished only if the record says that all its checks passed, that it was reviewed and that it is committed. Rationale: FR-012.
- BR-003: A stage needs the reviewer when it is ongoing and its last turn ended with a request that has no answer yet. Rationale: FR-008.
- BR-004: The view never writes to the record, the sessions or a repository. Rationale: C-001, C-005 and C-006.
- BR-005: Switching between CLI and Stages never stops, answers or sends anything. Rationale: FR-001.

## UC-002 Follow the turns and steps of a stage

### Actor
Reviewer

### Goal
See how the agent got to the result, and check the details.

### Covers
FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-015

### Preconditions
- A stage is selected (UC-001).

### Main flow
1. The page shows the turns of the stage, numbered from first to last. Each has its title, its violations if there are any, and its number of steps.
2. The page opens the turn that waits for the reviewer, or else the first turn.
3. An open turn shows the reviewer's message, then every step in order, then what the agent asks.
4. The reviewer opens a changed file and sees its diff with line numbers, added lines in green and removed lines in red.
5. The reviewer opens a command or hook and sees its log.
6. The reviewer closes a turn or step again by the same control.

### Alternative flows
- 1a. The agent recorded no title for the turn: the reviewer's message is shown as the title.
- 1b. The turn ended one stage and started the next: it appears in both stages, each time with its own title and only the steps of that stage. In the later stage the message is marked "same message, the agent carried on".
- 1c. The stage was worked on in several sessions: the turns of all of them are shown in order, each turn once.
- 1d. A session file is gone or cannot be read: the page says so in the place of its turns, and shows the turns of the other sessions.
- 3a. The last turn of an ongoing stage asks something that was not answered yet: the request is outlined.
- 3b. The turn was interrupted: it shows the steps until then and says that it was interrupted.
- 3c. A message was not written by the reviewer, such as a notice that a task has ended: it does not start a new turn.
- 4a. The session contains no line numbers for the change: the diff is shown without them.
- 4b. The change failed or was declined: the step says so, and has no diff.
- 5a. The log was not kept: the step still shows its result and says that the log is not available.
- 5b. The log or diff has more than 500 lines: the first 500 are shown, with a control that shows the rest.

### Postconditions
- The reviewer has seen what ran in each turn, without leaving the page.

### Business rules
- BR-006: A step belongs to exactly one stage: the one that was ongoing when the step ran. A turn is shown in every stage that has steps of it. Rationale: FR-009.
- BR-007: The order of turns and steps is the order in which they ran, also across sessions. Rationale: FR-006 and FR-010.
- BR-008: A turn or step that is stored in more than one session is shown once. Rationale: FR-010, a continued session copies earlier turns.
- BR-009: A changed file is never shown as the raw input of the tool. Rationale: FR-007, a diff is what the reviewer needs to judge.
- BR-010: Reading a file shows only its path. Rationale: the content is not something the agent made.
- BR-011: The calls that only record stages and turns are not shown as steps. Rationale: they are bookkeeping, and their content is already visible as titles, requests and stages.

## UC-003 See the whole diff of a stage

### Actor
Reviewer

### Goal
See everything that changed in a stage, whichever way it was changed.

### Covers
FR-014, FR-015

### Preconditions
- A stage is selected (UC-001).

### Main flow
1. The reviewer clicks the range of commits in the header.
2. The page shows the changed files between the commit before and the commit after the stage, each with its path and the number of lines added and removed.
3. The reviewer opens a file and sees its diff.
4. The reviewer clicks the range again, and the page shows the turns.

### Alternative flows
- 1a. The stage is ongoing: the page shows what changed from the commit before the stage up to now, including new files and changes that are not committed.
- 2a. One of the commits no longer exists: the page says that the diff of the stage is not available and why. The turns and steps stay available.
- 2b. Nothing changed: the page says so.
- 3a. The file is not text: the page shows that it changed, without a diff.
- 3b. The diff has more than 500 lines: the first 500 are shown, with a control that shows the rest.

### Postconditions
- Nothing changed in the repository.

### Business rules
- BR-012: The diff is always read from Git and never stored. Rationale: C-003.
- BR-013: The diff contains every change in the range, also one that no step accounts for. Rationale: FR-014, commands can change files too.

## UC-004 Record a stage while working

### Actor
Agent, following the AIUP routine

### Goal
Leave a reliable record of each stage, so that the reviewer can look back on it.

### Covers
FR-003, FR-009, FR-010, FR-011, FR-012

### Preconditions
- The agent works on a feature with the AIUP routine, in a session of the AIUP repository.

### Main flow
1. The agent starts a stage with its name, its repository, the documents it is based on, and whether it is ad hoc. The script records the current commit, the time and the session.
2. The agent does the work of the stage.
3. The agent runs the checks of the stage. The script records the result of each and keeps the logs on this computer.
4. The agent ends its turn by recording a title and what it needs from the reviewer.
5. The reviewer reviews the work: for a document the status becomes `approved`, for code the reviewer says so in a message.
6. The work is committed, by the reviewer or by the agent when told to.
7. The agent finishes the stage. The script records the review and the commit after the stage.
8. The agent commits the record in the AIUP repository, on its own.
9. The agent starts the next stage, if the reviewer's message allows it.

### Alternative flows
- 1a. Another stage of the feature is still ongoing: the script refuses and names that stage.
- 2a. The work goes on in another session: the script adds that session to the stage when the agent records something in it.
- 3a. A check fails: the script records that, and the stage stays ongoing. The agent fixes the problem and runs the checks again, or asks the reviewer.
- 5a. The reviewer asks for a change: the agent goes back to step 2 in the same stage.
- 7a. A check failed, did not run, or files changed after it: the script refuses and says which check has to run again.
- 7b. The review is missing: the script refuses and says so.
- 7c. Work of the stage is not committed: the script refuses and names the files.
- 7d. No commit was made since the start of the stage: the script refuses and says so.
- 9a. The agent needs an answer first: it ends the turn as in step 4.

### Postconditions
- The record contains the stage with its status, checks, sessions and the commits before and after it.
- The source repository contains only the work itself.

### Business rules
- BR-014: A stage can be finished only if all its checks passed on exactly the files that were committed, the review is recorded, and nothing of the stage is uncommitted. Rationale: FR-012.
- BR-015: A feature has at most one ongoing stage. Rationale: BR-006, otherwise a step could belong to two stages.
- BR-016: The agent records a review only after the reviewer approved the work in a message or in the document itself. The record names that turn. Rationale: only the reviewer approves, and the view shows what the approval was based on.
- BR-017: The record contains no logs, command output, messages or diffs. Rationale: C-002 and C-003, the repository is public.
- BR-018: The script only reads the source repository. Rationale: C-001.
- BR-023: The agent changes files only while a stage is ongoing. For work outside the planned stages it first starts an ad hoc stage. Turns without an ongoing stage are not shown. Rationale: FR-003, no change may go unseen.

## UC-005 Count the violations of a stage

### Actor
Agent, by changing code

### Goal
Show the reviewer how often a code rule was broken, and which files were really scanned.

### Covers
FR-013, FR-006, FR-012

### Preconditions
- A code stage is ongoing.

### Main flow
1. The agent writes or edits `.ts` or `.tsx` files and ends its turn.
2. The `ast-grep-scan` hook scans all files that changed since its previous scan, and keeps the result on this computer, together with the session.
3. The hook reports the violations to the agent, which continues its turn.
4. The agent fixes them and ends its turn again, and the hook scans those files again.
5. The page shows each scan as one step of the turn, with its files and its number of violations, and adds new violations to the count of the turn and the stage.

### Alternative flows
- 1a. The agent adds a violation and removes it before the end of the turn: no scan sees it, and it is not counted.
- 2a. The files are clean: the hook keeps a result with zero violations, and the step shows "no violations".
- 2b. The scan could not run, or its result was not kept: as soon as the turn is over, the change shows "not scanned", and the ast-grep check of the stage cannot pass on it.
- 2c. The result cannot be written: the hook still reports the violations to the agent as before.
- 2d. The reviewer interrupted the turn, so that the hook did not run: the changes are scanned at the end of the next turn.
- 3a. The agent changes nothing after the report: the hook lets the turn end. The violation stays counted, and the ast-grep check of the stage cannot pass.
- 4a. The agent does not fix the violation before the next scan: that scan shows it again, but it is not counted again.
- 4b. A violation was fixed and comes back later: it is counted again.
- 5a. A code file was changed by a command and not by the tools for writing and editing: the hook does not see it. The checks of the stage (UC-004, step 3) scan every changed file and count what they find.

### Postconditions
- Every scan has a result, or is shown as not done.

### Business rules
- BR-019: A violation counts from the moment a scan finds it, also when it is fixed in the same turn. Rationale: FR-013.
- BR-020: Two findings are the same violation if the rule, the file and the offending text are the same and the violation was there in the previous scan of that file. Rationale: line numbers move when a file is edited.
- BR-021: "No violations" is shown only if a scan ran and found nothing. Rationale: FR-013, a missing result proves nothing.
- BR-022: Scan results and logs are kept in `~/.unshrimp` and never in a repository. Rationale: C-002.
- BR-024: Scan results and logs are removed 30 days after they were made. Rationale: Claude Code removes sessions after that time by default, and without the session there is no step to show them at.

## Open questions

- [x] What happens to a turn in which no stage is ongoing, for example a question between two stages? Answer: the view does not show it, and the routine requires an ad hoc stage as soon as the agent wants to change something outside a stage (BR-023).
- [x] How long are scan results and logs kept in `~/.unshrimp`? Answer: 30 days, like the sessions (BR-024).
- [x] When does the ast-grep hook run? Answer: once at the end of a turn, and no longer after every change, as asked by the reviewer while trying the page.
