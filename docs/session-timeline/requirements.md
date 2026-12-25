---
feature: session-timeline
status: finished
---

# Requirements: Session timeline — look back at how a feature was built, stage by stage

## Functional requirements

### FR-001 Switch between the session and its stages
As a reviewer, I want a switch at the top of the sidebar between CLI and Stages, so that I can look back without losing the session that is open. Whatever is running in the session goes on while I look at the stages.
Rationale: the smallest switch that fits the design. Git gets its place in the switch when that view is built (C-008).

### FR-002 See all stages of a feature
As a reviewer, I want a list of the stages of a feature in the order they happened, with the feature's name and a count such as "5 stages done, 1 ongoing", so that I see at a glance where the feature stands. Each stage shows its name, its number of turns, its violations if there are any, and whether it is finished, ongoing or needs me. If several features have stages, the one worked on last is shown, and a menu on its name lets me choose another. If there are no stages yet, the view says so.
Rationale: this overview is the purpose of the feature.

### FR-003 Add a stage at any point
As a reviewer, I want a stage to be added at any point, also halfway through a feature, so that extra work shows up as a stage of its own. Such a stage is labelled "ad hoc".
Rationale: work such as tracing old code before a layer is not known in advance.

### FR-004 See the state of one stage
As a reviewer, I want the chosen stage to show its name, status, number of turns and violations, repository, range of commits and the documents it started from, and the result of each check, so that I know what the stage is based on and whether I can trust it. The checks of a document are its structure and my approval. The checks of code are ast-grep, the type check, the tests and my review.
Rationale: a check mark is worth something only if I can see what is behind it.

### FR-005 See the turns of a stage
As a reviewer, I want the turns of a stage numbered from first to last, each with a title that says what the agent did, its number of steps, its violations if there are any, and "waiting for you" if it needs me, so that I can follow the work without reading everything. I can open and close each turn. The turn that waits for me is open at the start, and otherwise the first turn is.
Rationale: my own message, such as "yes", does not say what happened in the turn.

### FR-006 See every step of a turn
As a reviewer, I want an open turn to show my message and then everything the agent did, in order, so that I can see how it got to the result. A file that was read shows its path. A changed file shows its path and the number of lines added and removed. A command shows the command and its exit code. A hook shows its name with the label "hook", its exit code if it is known, and its result. A scan also shows which files it covered, and its log says what was run and which rules were checked. Any other tool shows its name and what it was used on.
Rationale: today the page leaves out everything the agent only read or searched, and all hooks.

### FR-007 Open a step for its diff or log
As a reviewer, I want to open a changed file as a red and green diff with line numbers, and a command or hook as its log, so that I can check the details without another program.
Rationale: seeing the diff of a session now needs a separate editor.

### FR-008 See what the agent asks from me
As a reviewer, I want each turn to end with what the agent needs from me, and the request I still have to answer to stand out, so that I always know what my next move is.
Rationale: the agent leads the routine, and the view has to make that visible.

### FR-009 One turn can belong to two stages
As a reviewer, I want a turn that ends one stage and starts the next to appear in both, each with only its own steps, so that both stages are complete.
Rationale: after "approved", the agent commits one document and drafts the next in the same turn. When the session in which `cli-commands` was built is split at its commits, 34 of the 38 parts start in the middle of a turn.

### FR-010 One stage can span several sessions
As a reviewer, I want a stage that was worked on in more than one session to show the turns of all of them in order, each turn once, so that a restart does not break the overview.
Rationale: a continued session can start with a copy of the earlier turns.

### FR-011 The routine records its stages
As a reviewer, I want the agent to record when a stage starts and ends, and to give each turn a title and its request to me, so that the overview rests on what was stated and not on guesses. A turn without a title shows my message instead.
Rationale: the sessions do not contain this information. Commits alone do not mark the stages, because work continues after a commit in the same turn.

### FR-012 A stage finishes only when it is really done
As a reviewer, I want a stage to be finished only when its checks ran and passed, nothing changed since then, I reviewed the work and it is committed, so that a check mark can be relied on. As long as one of these is missing, the stage stays ongoing and shows what is missing.
Rationale: a commit alone says nothing about the checks or my review.

### FR-013 Count every violation
As a reviewer, I want each stage and turn to count every violation that ast-grep found, also when it was fixed later, so that I see how often the agent broke a rule. A violation that is still there at the next scan counts once. A file that was not scanned shows "not scanned" and never "no violations".
Rationale: a clean scan leaves no trace in the session today, so it cannot be told apart from a scan that did not run.

### FR-014 See the whole diff of a stage
As a reviewer, I want to see everything that changed between the first and last commit of a stage, or up to now for an ongoing stage, by clicking the range of commits, so that I also see changes made by commands, which have no diff of their own.
Rationale: the diffs of the steps show how the agent got there; this one shows the result.

### FR-015 Know what is missing
As a reviewer, I want the view to say what it cannot show and why, and to show the rest, so that an old stage stays useful. This covers a commit that no longer exists, a session file that is gone or cannot be read, and a log that was not kept.
Rationale: a squash merge can remove the commits of a stage, and Claude Code deletes old sessions (C-006).

## Non-functional requirements

### NFR-001 Stages open quickly
A stage from a session file of 30 MB is shown within 2 seconds.
Rationale: long sessions reach this size, and reading one took 0.2 seconds in a trial.

### NFR-002 New work appears by itself
While the view is open, a new step or a change of status appears within 5 seconds, without reloading the page. What I have opened stays open, and the list does not jump.
Rationale: the agent can be at work in the normal CLI while I look at the page.

### NFR-003 Long logs and large diffs stay usable
A log or diff of more than 500 lines shows its first 500 lines and a control that shows the rest. Opening a log or diff of 10,000 lines takes at most 1 second.
Rationale: test logs and generated files can be very long.

### NFR-004 Everything works with the keyboard
Every control of the view can be reached and used with the keyboard alone, and the focus is always visible.
Rationale: the rest of the page works this way too.

## Constraints

### C-001 The source repository gets no trace of AIUP
The source repository is only read. The view and the script add no commits, commit trailers, notes, hooks, tags, refs, configuration or files to it. The one agreed exception is that test names contain rule and scenario IDs, as they do now.
Rationale: the source repository has to stand on its own.

### C-002 Logs stay on this computer
Logs, transcripts and command output are never committed. What Claude Code does not keep itself, such as the results of ast-grep scans, is kept in `~/.unshrimp`.
Rationale: they can contain private data, and both repositories are public.

### C-003 Stages are recorded in the AIUP repository
The AIUP repository holds one record per feature, outside `docs/<feature>/`. It contains for each stage the name, order, status, repository, check results, session IDs, the documents it started from, and the commit before and after. It contains no diffs. The path of the source repository on this computer is kept in a file that is not committed.
Rationale: `docs/<feature>/` holds exactly three documents, and a diff can be read from Git again.

### C-004 Nothing about the stages is fixed in the code
Names, number and order of the stages always come from the record.
Rationale: the routine can change, and stages can be added at any point (FR-003).

### C-005 The view only shows
Nothing can be approved, committed, changed or sent from this view, and it has no message box.
Rationale: it is for looking back; the work itself happens in the session.

### C-006 The session files belong to Claude Code
The view reads the session files and never changes them. They are deleted 30 days after their last use, unless the Claude settings say otherwise, and their format is not documented.
Rationale: the Agent SDK leaves out hook results and everything before the last summary of a long session: in one session it returned 117 of 6,345 entries. The files therefore have to be read directly.

### C-007 Built on the existing code
The feature extends the existing session history, command and diff parts, and uses the existing colours and fonts. It keeps the structure of ports and adapters, has its tests next to the code and contains no comments.
Rationale: requested by the reviewer.

### C-008 Out of scope
A message box, approving or committing from the view, the Git view, comparing features, statistics on tokens or time, and the work of subagents are not part of this feature. A subagent shows as one step.
Rationale: requested by the reviewer. The work of subagents is stored in separate files and can be added later.

### C-009 The routine changes with it
The AIUP routine tells the agent to record stages and turns, and to change code only with the tools for writing and editing files. The rule against comments also covers `.tsx` files. Finishing a code stage scans every file that changed in it. Hooks work from whichever folder the session is in.
Rationale: a file changed by a shell command has no diff of its own and is not scanned by the hook. The status hook failed whenever the session was in another folder.

## Glossary

- **Stage**: a part of the work on a feature that ends with a reviewed commit, such as one document or one layer.
- **Ad hoc stage**: a stage that is not one of the documents or planned layers.
- **Turn**: one message of the reviewer and everything the agent does until the next one.
- **Step**: one thing that ran in a turn: reading or changing a file, a command, a hook or another tool.
- **Check**: something that has to be in order before a stage is finished (FR-004).
- **Violation**: one place in a file where ast-grep found that a code rule was broken.
- **Hook**: a script that Claude Code runs by itself, such as `aiup-status` for every message and `ast-grep-scan` at the end of a turn.
- **Record**: the file in the AIUP repository that describes the stages of one feature (C-003).
- **AIUP repository**: `unshrimp-aiup`, with the documents and the routine.
- **Source repository**: `unshrimp`, with the code.
- **Needs you**: the agent has stopped and waits for the reviewer.

## Open questions

- [x] How should the whole diff of a stage be opened (FR-014)? The design shows the range of commits but no diff. Answer: clicking the range opens the changed files below the header, in the style of the steps.
- [x] Which feature does the view show when several have a record? Answer: the one that was worked on last, with a menu on the feature's name to choose another.
- [x] The rule against comments skips `.tsx` files, so ast-grep calls them clean without checking them. Should this feature extend the rule? Answer: yes, because the count in FR-013 is otherwise wrong for the page's code. There are no comments in those files now.
- [x] Start from PR 4, PR 5, or wait until they are merged? Answer: both are merged, so the code starts from `master`.
- [x] Is a start/finish script in the AIUP repository fine for recording stages? Answer: yes, accepted with the plan. It also means changing the instructions of the routine and the ast-grep hook (C-009).
- [x] Is the review confirmed by the commit alone, or by a separate step? Answer: by a separate step, accepted with the plan, because the agent also commits when told to. For a document it is the status `approved`; for code it is the reviewer's message, which stays visible in the turn.
- [x] When is the record committed? It contains the commit that ends the stage, so it cannot be part of that commit. Answer: in a small commit of its own in the AIUP repository, accepted with the plan.
- [x] Does a violation that stays through several scans count more than once? Answer: no, once, accepted with the plan (FR-013).
- [x] Do features from before this one appear? Answer: no, accepted with the plan. They have no record, and it is not rebuilt.
- [x] Can the feature branches of the source repository stay after a squash merge? Answer: yes, on this computer, accepted with the plan. Otherwise the diffs of older stages are lost (FR-015).
