---
feature: session-timeline
status: finished
---

# Test scenarios: Session timeline — look back at how a feature was built, stage by stage

Unless a scenario says otherwise, the feature `checkout` has a record with four stages: "Requirements" (finished), "Use cases" (finished), "Trace old prices" (finished, ad hoc) and "Service logic" (ongoing). The page is open in Stages, and all sessions and commits exist.

## TS-001 The stages of a feature are listed in order

### Covers
UC-001, main flow; UC-001, alternative flow 3a

### Proves
BR-001

### Scenario
- Given the record of `checkout`, in which "Trace old prices" is marked as ad hoc
- When the reviewer chooses Stages in the sidebar
- Then the page shows "checkout", "3 stages done, 1 ongoing" and the four stages in the order of the record, "Trace old prices" has the label "ad hoc", and "Service logic" is selected

## TS-002 Stages with other names and another order need no change to the page

### Covers
UC-001, main flow

### Proves
BR-001

### Scenario
- Given a record with the stages "Spike", "Banana" and "Contract", all finished
- When the reviewer opens Stages
- Then the page shows "3 stages done" and exactly these three stages in this order, and "Contract" is selected

## TS-003 The header shows what a stage is based on

### Covers
UC-001, main flow

### Proves
BR-002

### Scenario
- Given "Use cases" is finished, belongs to the AIUP repository, ran from commit `a1b2c3d` to `b2c3d4e`, started from `requirements.md` and has 2 turns
- When the reviewer selects "Use cases"
- Then the header shows "finished", the checks Structure and Approved as passed, "2 turns", "0 violations", the repository, `a1b2c3d → b2c3d4e` and "started from requirements.md"

## TS-004 A stage is not finished while a check is failed, missing or out of date

### Covers
UC-001, alternative flow 5a

### Proves
BR-002

### Scenario
- Given "Service logic" is committed, its tests failed, its type check did not run, and a file changed after ast-grep passed
- When the reviewer selects "Service logic"
- Then the stage is ongoing, and the header shows the tests as failed, the type check as not run and ast-grep as out of date

## TS-005 A stage shows that it needs the reviewer

### Covers
UC-001, main flow, step 3; UC-002, alternative flow 3a

### Proves
BR-003

### Scenario
- Given the last turn of "Service logic" ended with the request "Review the service layer"
- When the reviewer looks at the list and at that turn, and then answers "Looks good" in the session
- Then the stage first shows "needs you", the turn shows "waiting for you" and its request is outlined, and after the answer none of the three is shown any more

## TS-006 Switching views does not disturb the session

### Covers
UC-001, alternative flow 1a

### Proves
BR-005

### Scenario
- Given CLI is shown, Claude is working, a card waits for approval and the input contains "also check"
- When the reviewer chooses Stages, waits 10 seconds and chooses CLI again
- Then Claude has gone on working, the card still waits, and the input still contains "also check"

## TS-007 Without a record the page says that there are no stages

### Covers
UC-001, alternative flow 2a

### Proves
BR-001

### Scenario
- Given an AIUP repository without any record
- When the reviewer chooses Stages
- Then the page says that there are no stages yet, and shows no error

## TS-008 The feature worked on last is shown, and another can be chosen

### Covers
UC-001, alternative flow 2b

### Proves
BR-001

### Scenario
- Given `checkout` was worked on yesterday and `search` today
- When the reviewer opens Stages and then chooses `checkout` from the menu on the name
- Then the page first shows the stages of `search`, and then those of `checkout`

## TS-009 A damaged record does not hide the other features

### Covers
UC-001, alternative flow 2c

### Proves
BR-001

### Scenario
- Given the record of `search` ends halfway through a line, and the record of `checkout` is fine
- When the reviewer opens Stages
- Then the page says that the record of `search` cannot be read and names the file, and `checkout` can be chosen

## TS-010 An unknown source repository does not hide the turns

### Covers
UC-001, alternative flow 5b

### Proves
BR-001

### Scenario
- Given the location of the source repository is not set on this computer
- When the reviewer selects "Service logic"
- Then the header says that the source repository was not found, and the turns and steps are shown

## TS-011 New work appears while the page is open

### Covers
UC-001, alternative flow 6a

### Proves
BR-001 and NFR-002

### Scenario
- Given "Use cases" is selected, its second turn is open, and the agent works on "Service logic" in the normal CLI
- When the agent runs `npm test` and then starts the stage "Page"
- Then "Service logic" gets a step more and "Page" appears within 5 seconds, "Use cases" is still selected with its second turn open, and the list has not jumped

## TS-012 Looking changes nothing

### Covers
UC-001, main flow; UC-002, main flow; UC-003, main flow

### Proves
BR-004

### Scenario
- Given the content of both repositories including their `.git` folders, the records and the session files is noted
- When the reviewer opens every stage, turn, step and stage diff
- Then all of it is still exactly the same

## TS-013 Turns show what the agent did

### Covers
UC-002, main flow

### Proves
BR-007

### Scenario
- Given "Use cases" has two turns: "Draft the use cases" with 5 steps and "Commit the approved use cases" with 2 steps
- When the reviewer selects "Use cases"
- Then the turns are numbered 1 and 2 with these titles and "5 steps" and "2 steps", the first is open, and it shows the reviewer's message, the steps in the order in which they ran, and the request

## TS-014 The turn that waits for the reviewer is open

### Covers
UC-002, main flow, step 2

### Proves
BR-003

### Scenario
- Given "Service logic" has three turns, and the third waits for the reviewer
- When the reviewer selects "Service logic"
- Then only the third turn is open

## TS-015 Each kind of step shows its own summary

### Covers
UC-002, main flow, steps 3 to 6

### Proves
BR-009 and BR-010

### Scenario
- Given a turn that read `price.ts`, searched for "discount", replaced one line by two in `price.ts`, ran `npm test` with exit code 1, and was preceded by the hook `aiup-status`
- When the reviewer opens the turn and then every step that can be opened
- Then the read step shows only the path and cannot be opened, the search shows "discount", the change shows "+2 −1" and a red and green diff with line numbers, the command shows "exit 1" and its log, the hook has the label "hook" and its log, and the raw input of the change is shown nowhere

## TS-016 A new file is shown as added lines

### Covers
UC-002, main flow, step 4

### Proves
BR-009

### Scenario
- Given a turn in which the agent created `tax.ts` with 3 lines
- When the reviewer opens that step
- Then the step shows "+3 −0" and the lines 1 to 3 in green

## TS-017 A turn without a title shows the reviewer's message

### Covers
UC-002, alternative flow 1a

### Proves
BR-006

### Scenario
- Given a turn that began with "fix the rounding" and for which no title was recorded
- When the reviewer looks at the turns
- Then the title of that turn is "fix the rounding"

## TS-018 One message that ends a stage and starts the next appears in both

### Covers
UC-002, alternative flow 1b

### Proves
BR-006

### Scenario
- Given the message "Approved", after which the agent committed the requirements, finished "Requirements", started "Use cases" and wrote `use-cases.md`
- When the reviewer looks at both stages
- Then the last turn of "Requirements" contains the commit but not the new file, the first turn of "Use cases" contains the new file but not the commit, each has its own title, and the second is marked "same message, the agent carried on"

## TS-019 One message can touch three stages

### Covers
UC-002, alternative flow 1b

### Proves
BR-006

### Scenario
- Given one message in which the agent finished stage A, started and finished stage B, and started stage C, with 2, 3 and 4 steps
- When the stages are read
- Then the turn appears in all three with 2, 3 and 4 steps, and no step appears twice

## TS-020 A stage over two sessions shows every turn once

### Covers
UC-002, alternative flow 1c; UC-004, alternative flow 2a

### Proves
BR-007 and BR-008

### Scenario
- Given "Service logic" has two turns in session 1, and session 2 begins with a copy of these and adds a third
- When the reviewer selects "Service logic"
- Then exactly three turns are shown, in the order in which they happened

## TS-021 A long session is shown from its beginning

### Covers
UC-002, main flow

### Proves
BR-007

### Scenario
- Given a session that Claude Code has summarized twice, with the stage "Requirements" before the first summary
- When the reviewer selects "Requirements"
- Then all its turns and steps are shown, and the summaries themselves are not shown as messages of the reviewer

## TS-022 A missing session is named, and the rest is shown

### Covers
UC-002, alternative flow 1d

### Proves
BR-007

### Scenario
- Given "Service logic" was worked on in two sessions, and the file of the first was deleted
- When the reviewer selects "Service logic"
- Then the page says in the place of the first turns that this session is no longer available, and shows the turns of the second session, the checks and the commit range

## TS-023 A session file with damaged or unknown lines is still read

### Covers
UC-002, alternative flow 1d

### Proves
BR-007

### Scenario
- Given a session file with one line that is cut off and one line of an unknown kind
- When the reviewer selects the stage
- Then every other step of that session is shown

## TS-024 An interrupted turn says so

### Covers
UC-002, alternative flow 3b

### Proves
BR-007

### Scenario
- Given a turn in which the reviewer pressed Esc after two steps
- When the reviewer opens the turn
- Then it shows both steps and says that it was interrupted

## TS-025 Messages that the reviewer did not write do not start a turn

### Covers
UC-002, alternative flow 3c

### Proves
BR-006

### Scenario
- Given a turn during which Claude Code added a notice that a background task had ended and the output of `/model`
- When the reviewer looks at the stage
- Then this is still one turn, and neither text is shown as a message of the reviewer

## TS-026 A change without line numbers still has a diff

### Covers
UC-002, alternative flow 4a

### Proves
BR-009

### Scenario
- Given a change from "red" to "blue" for which the session has no line numbers
- When the reviewer opens the step
- Then "red" is shown as removed and "blue" as added, without line numbers

## TS-027 A change that did not happen has no diff

### Covers
UC-002, alternative flow 4b

### Proves
BR-009

### Scenario
- Given one change that failed because the text was not found, and one that the reviewer declined
- When the reviewer opens the turn
- Then the steps say "failed" and "declined", have no line counts and cannot be opened as a diff

## TS-028 A log that was not kept is named as missing

### Covers
UC-002, alternative flow 5a

### Proves
BR-021

### Scenario
- Given the hook `ast-grep-scan` found 2 violations, and its log was removed since
- When the reviewer opens the step
- Then the step still shows "2 violations" and says that the log is not available

## TS-029 Long logs and diffs open quickly and in parts

### Covers
UC-002, alternative flow 5b; UC-003, alternative flow 3b

### Proves
BR-009 and NFR-003

### Scenario
- Given a command with a log of 10,000 lines, a step with a diff of 10,000 lines and a stage diff of 10,000 lines
- When the reviewer opens each of them, and then chooses to see the rest
- Then each opens within 1 second with its first 500 lines, and after that shows all lines

## TS-030 Bookkeeping is not shown as steps

### Covers
UC-002, main flow, step 3

### Proves
BR-011

### Scenario
- Given a turn in which the agent wrote one file, ran the checks, recorded a title and finished the stage
- When the reviewer opens the turn
- Then it shows the file, the scan and the checks, but not the calls that recorded the title and finished the stage

## TS-031 The whole diff of a finished stage

### Covers
UC-003, main flow

### Proves
BR-012 and BR-013

### Scenario
- Given a finished stage in which the agent edited `price.ts`, and a command changed `package.json`
- When the reviewer clicks the commit range, opens both files and clicks the range again
- Then the page shows both files with their line counts and diffs, and after that the turns

## TS-032 The whole diff of an ongoing stage includes uncommitted work

### Covers
UC-003, alternative flow 1a

### Proves
BR-013

### Scenario
- Given an ongoing stage with one committed change, one change that is not committed and one new file that Git does not know yet
- When the reviewer clicks the range, which ends in "working tree"
- Then all three are shown, and Git's list of staged files is unchanged

## TS-033 A commit that no longer exists

### Covers
UC-003, alternative flow 2a

### Proves
BR-012

### Scenario
- Given the commit after "Trace old prices" is gone since a squash merge
- When the reviewer selects that stage and clicks the range
- Then the page says that the diff is not available because the commit no longer exists, and the turns with the diffs of their steps are still shown

## TS-034 A stage diff without text or without changes

### Covers
UC-003, alternative flows 2b and 3a

### Proves
BR-013

### Scenario
- Given one stage that changed only `logo.png`, and one ongoing stage in which nothing changed yet
- When the reviewer opens the diff of both
- Then the first shows `logo.png` as changed without a diff, and the second says that nothing changed

## TS-035 A stage is recorded from start to finish

### Covers
UC-004, main flow

### Proves
BR-014, BR-016 and BR-017

### Scenario
- Given no stage is ongoing, and the source repository is at commit `a1b2c3d`
- When the agent starts "Contract", writes a file, runs the checks, which pass, records the title "Build the contract" and the request "Review it", and after the message "Looks good, commit it" commits as `b2c3d4e` and finishes the stage
- Then the record contains "Contract" as finished, with passed checks, the session, the turn of the approval and `a1b2c3d` and `b2c3d4e`, it contains no log, output, message or diff, and it can be committed on its own

## TS-036 Only one stage can be ongoing

### Covers
UC-004, alternative flow 1a

### Proves
BR-015

### Scenario
- Given "Service logic" is ongoing
- When the agent starts the stage "Page"
- Then the script refuses, names "Service logic", and the record is unchanged

## TS-037 A failing check keeps the stage ongoing

### Covers
UC-004, alternative flow 3a

### Proves
BR-014

### Scenario
- Given an ongoing code stage in which one test fails
- When the agent runs the checks, tries to finish the stage, repairs the test and runs the checks again
- Then the first run is recorded as failed, finishing is refused with the name of the failed check, and the second run is recorded as passed

## TS-038 A requested change stays in the same stage

### Covers
UC-004, alternative flow 5a

### Proves
BR-006

### Scenario
- Given "Contract" waits for review
- When the reviewer writes "rename it to Price" and the agent does so
- Then "Contract" is still ongoing and has one turn more, and no stage was added

## TS-039 A change after the checks makes them out of date

### Covers
UC-004, alternative flow 7a

### Proves
BR-014

### Scenario
- Given all checks of "Contract" passed
- When one more line is changed in `price.ts`, that is committed, and the agent finishes the stage
- Then the script refuses and says that the checks have to run again

## TS-040 Committing after the checks does not make them out of date

### Covers
UC-004, main flow, steps 3 to 7

### Proves
BR-014

### Scenario
- Given all checks of "Contract" passed on work that is not committed, and the reviewer approved it
- When exactly these files are committed and the agent finishes the stage
- Then the stage is finished without running the checks again

## TS-041 A stage cannot be finished without a review

### Covers
UC-004, alternative flow 7b

### Proves
BR-016

### Scenario
- Given a document stage whose document still has the status `draft`, and a code stage for which no review was recorded, both with passed checks and committed work
- When the agent finishes either of them
- Then the script refuses both and says that the review is missing

## TS-042 A stage cannot be finished with uncommitted or no work

### Covers
UC-004, alternative flows 7c and 7d

### Proves
BR-014

### Scenario
- Given one reviewed stage in which `price.ts` is not committed, and one in which no commit was made since the start
- When the agent finishes either of them
- Then the script refuses the first and names `price.ts`, and refuses the second because there is no commit

## TS-043 The script leaves no trace in the source repository

### Covers
UC-004, main flow

### Proves
BR-018

### Scenario
- Given the content of the source repository including its `.git` folder is noted after the work was committed
- When the agent runs start, the checks and finish
- Then all of it is the same, apart from files that the project's own type check and tests produce

## TS-044 Work outside the planned stages gets a stage of its own

### Covers
UC-004, main flow, steps 1 and 9; UC-004, alternative flow 9a

### Proves
BR-023

### Scenario
- Given "Use cases" is finished and no stage is ongoing
- When the reviewer asks "what is a hook?", and then "add a missing test first", for which the agent starts the ad hoc stage "Missing test"
- Then the first question appears in no stage, and the second message is the first turn of "Missing test"

## TS-045 A violation that is fixed after the report still counts

### Covers
UC-005, main flow; UC-005, alternative flows 1a, 2a and 3a

### Proves
BR-019

### Scenario
- Given an ongoing code stage without violations
- When the agent writes `price.ts` with a comment on line 1 and `tax.ts` without one, ends its turn, gets the report, removes the comment and ends its turn again
- Then the turn shows two scans, "2 files" with "1 violation" and `price.ts` with "no violations", and the turn and the stage both show "1 violation"
- And if the agent had removed the comment before the end of its turn, there would be one scan with "no violations" and nothing to count
- And if the agent had changed nothing after the report, its turn would have ended with the violation still counted

## TS-046 A violation that stays is counted once, and one that comes back again

### Covers
UC-005, alternative flows 4a and 4b

### Proves
BR-020

### Scenario
- Given `price.ts` contains the comment `// tax`, which was counted once
- When the agent adds a line above it in one turn, removes the comment in the next, and adds `// tax` again in the one after
- Then the first scan does not raise the count, and the last one raises it to 2

## TS-047 A comment in a page component is found

### Covers
UC-005, main flow, steps 1 to 3

### Proves
BR-019

### Scenario
- Given an ongoing code stage
- When the agent writes `button.tsx` with the comment `{/* later */}` and ends its turn
- Then the hook reports it to the agent, and the step shows "1 violation"

## TS-048 A file that was not scanned is never called clean

### Covers
UC-005, alternative flows 2b and 2d

### Proves
BR-021

### Scenario
- Given ast-grep cannot be started
- When the agent writes `price.ts`, runs the checks of the stage and ends its turn
- Then the change shows "not scanned" as soon as the turn is over, and the ast-grep check does not pass
- And if the reviewer had interrupted the turn instead, `price.ts` would be scanned at the end of the next turn and no longer show "not scanned"

## TS-049 A result that cannot be kept does not stop the hook

### Covers
UC-005, alternative flow 2c

### Proves
BR-021

### Scenario
- Given the folder `~/.unshrimp` cannot be written to
- When the agent writes `price.ts` with a comment and ends its turn
- Then the agent still gets the report of the violation, and the step shows "not scanned" or the violation from the session, but never "no violations"

## TS-050 Code changed by a command is scanned by the checks

### Covers
UC-005, alternative flow 5a

### Proves
BR-013 and BR-019

### Scenario
- Given a command added a comment to `price.ts`, so that the hook did not see it
- When the agent runs the checks of the stage
- Then the ast-grep check fails with "1 violation", and the stage counts it

## TS-051 The hooks work from every folder

### Covers
UC-005, main flow, step 2

### Proves
BR-021

### Scenario
- Given a session of the AIUP repository that has moved to the folder `docs/checkout`
- When the reviewer sends a message, and the agent writes `price.ts` and ends its turn
- Then `aiup-status` prints the status as usual, and the scan of `price.ts` is kept

## TS-052 Scan results and logs stay on this computer, for 30 days

### Covers
UC-005, main flow, step 2

### Proves
BR-022 and BR-024

### Scenario
- Given results and logs of 31 days and of 29 days ago
- When a new scan is kept
- Then the oldest are removed and the others are still there, and neither repository contains a new file

## TS-053 A stage from a long session opens quickly

### Covers
UC-001, main flow, steps 5 and 6

### Proves
BR-007 and NFR-001

### Scenario
- Given a stage from a session file of 30 MB
- When the reviewer selects it
- Then its turns are shown within 2 seconds

## TS-054 Everything works with the keyboard

### Covers
UC-001, main flow; UC-002, main flow; UC-003, main flow

### Proves
BR-005 and NFR-004

### Scenario
- Given CLI is shown and the mouse is not used
- When the reviewer goes to Stages, selects "Use cases", opens a turn, a diff and a log, opens the stage diff and returns to CLI
- Then all of this works, and the focus is visible at every moment

## Open questions
