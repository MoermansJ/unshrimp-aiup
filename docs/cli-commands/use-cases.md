---
feature: cli-commands
status: approved
---

# Use cases: CLI commands — run shell commands from the page and continue earlier sessions

## UC-001 Start or continue a session

### Actor
User

### Goal
Choose between a fresh session and an earlier one, and get to a session that is ready for input.

### Covers
FR-007, FR-009, FR-010, FR-011, FR-012, FR-017, FR-018, FR-019, FR-024

### Preconditions
- The server is running and was started from the project folder.

### Main flow
1. The user opens the page, or chooses to start a new session while another one is open.
2. The page shows the start screen: a button for a fresh session and the project's earlier sessions, most recent first, each with its title and when it was last used.
3. The user selects an earlier session.
4. The page shows that session's prompts, replies and commands, newest first, beneath the input.
5. The page shows the session in the sidebar, shows Ask first as the approval mode, shows the current model and effort, and puts the cursor in the input.

### Alternative flows
- 1a. Something other than the app's own page tries to connect: the server refuses the connection before reading any message.
- 1b. In the open session Claude is working, a command is running or a request is waiting for approval: the page asks for confirmation before leaving it. If the user confirms, everything that is running stops, the request is declined, queued input is dropped and the start screen appears. If the user cancels, the session stays open and nothing changes.
- 2a. The project has no earlier sessions: the start screen says so and shows only the button for a fresh session.
- 3a. The user chooses a fresh session: the page opens an empty session, shows the starting options as a menu beneath the input, and continues at step 5. Choosing an option puts its text in the input: "Run a command with !" puts only the `!` there. The options disappear when the user types something or sends the first input.
- 4a. The earlier session cannot be read: the page says so and stays on the start screen.
- 5a. The remembered model is no longer available: the page uses the model from the Claude settings and says so.

### Postconditions
- Exactly one session is open, in Ask first.
- In an earlier session, Claude remembers what was said and done in it.
- The `CLAUDE.md`, hooks, skills and MCP servers that apply to the project folder are active.

### Business rules
- BR-001: The list contains only sessions of the project folder, whether they were started on this page or in the normal Claude CLI. Rationale: FR-009 and C-007.
- BR-002: Every session opens in Ask first, whatever mode was used before. Rationale: C-004, a riskier mode must be a deliberate choice each time.
- BR-003: A session in which Claude is working, a command is running or a request is waiting is never left without confirmation from the user. Rationale: FR-011, no work is lost by accident.
- BR-004: Only the app's own page, on the same machine, can connect to the server. Rationale: C-001 and C-002, whoever can connect can run commands.
- BR-005: An opened session gets a new shell in the project folder. An earlier session's folder changes and environment variables are not restored. Rationale: the previous shell no longer exists.
- BR-017: A session loads the same project setup as the Claude CLI does in that folder. Rationale: FR-012.
- BR-025: Every part of the page follows the theme of Draft 2, and parts of the drafts that do not work yet, such as the Git tab, are not shown. Rationale: FR-018, a control that does nothing is confusing.
- BR-027: The sidebar shows exactly the open session, and its status always matches what is happening in it. Rationale: FR-019 and C-007.

## UC-002 Run a typed command

### Actor
User

### Goal
Run a shell command from the page and follow its output as in a terminal.

### Covers
FR-001, FR-002, FR-003, FR-004, FR-011, FR-013, FR-016

### Preconditions
- A session is open.

### Main flow
1. The user types `!` followed by a command and presses Enter.
2. The page clears the input and adds a command block directly beneath it, showing the command and marked as running.
3. The server runs the command in the session's shell.
4. The page adds output to the block as the command produces it.
5. The command ends and the block shows its exit code.

### Alternative flows
- 1a. There is nothing after the `!`: nothing runs and no block is added.
- 1b. Claude is working or another typed command is running: the page shows the command as queued, and the flow continues at step 2 when its turn comes.
- 4a. The user stops the command, with the button or Esc: the command ends, the block keeps the output so far and is marked as stopped.
- 4b. The command waits for input or opens a full-screen program: it stays marked as running until the user stops it, as in 4a.
- 4c. The user closes or reloads the page: the browser asks for confirmation first. If the user confirms, the command stops. If the connection is lost without warning, the command stops too.
- 4d. The user moves the command to the background, with the button or Ctrl+B: it keeps running, its block is marked as running in the background and keeps showing new output, and the next queued input gets its turn.
- 5a. The command fails: the block shows its exit code marked as failed.

### Postconditions
- The block stays in the list, with its output and how it ended.
- A folder or environment change made by the command applies to the next typed command, unless the command was moved to the background.

### Business rules
- BR-006: Input starting with `!` always goes to the shell and never directly to Claude; all other input always goes to Claude and never to the shell. Rationale: FR-001, the user must be able to predict what runs.
- BR-007: A typed command never asks for approval, in any approval mode. Rationale: FR-001, typing it is the approval.
- BR-008: Typed commands in one session share one shell and run one at a time; only commands moved to the background run alongside others. Rationale: FR-003 and FR-016.
- BR-009: Nothing keeps running without an open page: not Claude, not a typed command, not a command in the background. Rationale: the user could neither see nor stop it.

## UC-003 Let Claude act with approval

### Actor
User

### Goal
Have Claude run commands and change files, while deciding what is allowed to happen.

### Covers
FR-002, FR-004, FR-005, FR-007, FR-008, FR-012, FR-013, FR-018, FR-020, FR-021, FR-023, FR-025

### Preconditions
- A session is open in Ask first.

### Main flow
1. The user sends a prompt.
2. The server passes the prompt to Claude, together with the typed commands and output Claude has not seen yet, including new output from commands in the background.
3. Claude asks to run a command or change a file.
4. The page adds a card directly beneath the input, showing exactly what will run or change, with Approve and Decline.
5. The user approves.
6. The action runs. A command appears as a command block with live output; a file change shows which file changed and how.
7. Claude continues with the result and finishes its reply.

### Alternative flows
- 1a. A typed command is running: the page shows the prompt as queued, and the flow continues at step 2 when the command ends or is moved to the background.
- 1b. The user takes queued input back before its turn, with the button or with Arrow up in an empty input: it leaves the queue and its text returns to the input.
- 1c. The user presses Shift+Enter: the input gets a new line and nothing is sent. This works for typed commands too.
- 2a. The prompt starts with `/` and the name of a skill: Claude runs that skill and the flow continues at step 3.
- 2b. The user sends another prompt while Claude is working: the page shows it as queued. Claude picks it up as soon as its current action is finished, or else when its reply is finished.
- 2c. The user stops Claude at any point before the reply is finished, with the button or, while no card is waiting, with Esc: Claude stops, a command it is running ends and is marked as stopped, a waiting request is declined, and the reply so far stays visible. Queued input gets its turn next.
- 3a. Claude uses a built-in read-only action, such as reading or searching files: it runs without a card. A shell command always gets a card, even a harmless one such as `ls`.
- 3b. The approval mode is Accept edits and Claude wants to change a file: the change is made without a card and the flow continues at step 6. A file outside the project folder, or one that can make programs run, such as a file in `.git`, `.claude` or `.vscode`, still gets a card.
- 3c. The approval mode is Plan: Claude replies with a proposal and changes no files. If it wants to run a command to look around, that still gets a card.
- 3d. A hook or a deny rule in the Claude settings blocks the action: a card can still appear, but the action does not run, even if the user approves it, and the page shows that it was blocked.
- 3e. Claude has a question for the user: the flow continues with UC-006, and then at step 7.
- 3f. The approval mode is Auto and the safety check lets the action through: it runs without a card and the flow continues at step 6. Changes to ordinary files in the project folder need no approval either.
- 3g. The approval mode is Auto and the safety check blocks the action, or gives no verdict: the action does not run, the page shows it as blocked with the reason if there is one, and Claude is told and continues in another way.
- 3h. The approval mode is Auto and the decision is left to the user, for example after several blocks in a row or when the safety check is not available: a card appears and the flow continues at step 4.
- 5a. The user declines: the action does not run, the card is marked as declined, and Claude stops and waits for the next prompt. Queued input gets its turn next.
- 5b. The page is closed or loses its connection before the user answers: the request counts as declined and Claude stops.
- 7a. Claude asks for another action: the flow continues at step 3.
- 7b. The user has scrolled down to older entries: what they are reading stays in place while new content is added at the top, and "Jump to newest" takes them back there. If Claude is still writing a message longer than the list, it takes them to its newest line, and the list follows it as in 7i.
- 7c. The user scrolls down: the next message gets the focus. If it is completely visible, the list does not move. If part of it is out of view, it snaps to the top of the list. A continuing scroll moves on by one message for each notch of the mouse wheel, or the same distance on a touchpad, and stops at a long message.
- 7d. The user scrolls inside a long message: it scrolls freely and stays where the user leaves it. When the user reaches its bottom or top, the list stops there. If the user keeps scrolling in that direction, the list does not move at first. Once they have scrolled in place for 400 ms, the next or previous message gets the focus, as in 7c or 7g. Short pauses between turns of the mouse wheel do not matter, but after a pause of one second, or a scroll in the other direction, the time starts again.
- 7e. The user arrives at a long message and turns back without having scrolled freely inside it, so upwards from its top or downwards from its bottom: the neighboring message gets the focus at once, as in 7c or 7g.
- 7f. The user drags the scrollbar: nothing holds the list. When the user lets go inside a long message, the list stays there; otherwise the nearest message snaps to the top. That message gets the focus.
- 7g. The user scrolls up: the previous message gets the focus and snaps to the top of the list, also if it was already visible. A long message snaps with its bottom to the bottom of the list instead, and scrolling on moves up through it as in 7d. A continuing scroll works as in 7c.
- 7h. The end of the list is reached before a message can get to the top: the list moves as far as it can, and the message still gets the focus.
- 7i. The message being written grows past the bottom of the list while it has the focus: the list scrolls along smoothly and keeps the end of that message at its bottom. "Jump to newest" is not shown meanwhile. When the message is complete, the list stays at its end.
- 7j. The user scrolls up, or drags the scrollbar up, while the list follows a message: the list stops following at once and scrolls as in 7d. When the user scrolls back to the end of that message, the list follows it again.
- 7k. A new message appears while the list follows another, such as a card or a queued prompt: the new message gets the focus and the list goes to its top. When a card has been answered, the list returns to the message being written and follows it again.
- 7l. The reply is complete and there is a suggestion for the next prompt: the page shows it as a menu with one option beneath the input. Choosing it puts it in the input. It disappears when the user types something or sends a prompt or command. After a stop, a decline or an error, in Plan mode, while input is queued, or when suggestions are switched off in the Claude settings, there is none.

### Postconditions
- Every action that needed approval was either approved by the user or did not run.
- Claude remembers the prompt, its reply and what was run or declined.

### Business rules
- BR-010: An action that needs approval never runs before the user approves that specific action. Rationale: FR-005 and C-005.
- BR-011: Nothing in the Claude settings on the machine can approve an action, including rules and hooks; they can still block one. In Auto this holds only for "always allow" rules for shell commands. Rationale: C-003, this went wrong before PR #1.
- BR-012: One approval covers one action; the next action asks again. Rationale: Ask first has no "always allow".
- BR-013: Claude receives typed commands and their output with the user's next prompt, not before, and the page shows that they are shared. Rationale: FR-008, output can contain secrets, so the user must know when it leaves the machine.
- BR-018: Prompts and typed commands share one queue and are handled in the order they were sent. Queued input never counts as an answer to a waiting request. Rationale: FR-013 and C-005.
- BR-019: After a stop or a decline, Claude never continues the interrupted work by itself; it acts only on a prompt from the user, which may be one that was already queued. Rationale: FR-004 and FR-005, as in the CLI.
- BR-022: Claude receives up to 30,000 characters of a command's output in full. If a successful command prints more, Claude receives a preview of up to 2,000 characters and the path of a file with the full output. If a failed command prints more than about 10,000 characters, Claude receives only the beginning and the end. The page always shows everything. Rationale: these are the limits of the CLI, so typed commands and Claude's own commands behave the same.
- BR-026: New content never moves what the user is reading in older entries. Rationale: FR-018, new entries are added above the older ones.
- BR-028: Snapping never makes part of a message unreachable, and it only follows the user's own scrolling. The one exception is following a message while it is being written (BR-033). Rationale: FR-020 and BR-026, long replies must stay readable and new content must not make the list jump.
- BR-029: The list holds the user at the top or bottom of a long message only if they have scrolled freely inside it since arriving there, or the list has followed it there. The time in place starts with the first movement that can no longer move the list, and the part where a touchpad swipe slows down by itself does not count. Only the time matters, not the force or distance. Rationale: FR-020, the hold prevents leaving by accident and must not take effort when leaving on purpose.
- BR-030: There is exactly one divider between two neighboring messages, and none above the first or below the last. Rationale: FR-021.
- BR-031: Exactly one message has the focus, starting with the newest. A new message takes the focus only if the newest message had it and the list is at its top or at the end of that message; otherwise the focus stays where it is. "Jump to newest" also moves the focus there. Rationale: FR-020 and BR-026, the focus shows where the user is reading.
- BR-032: The focus never decides which request is answered. Ctrl+Enter and Esc always answer the waiting card that shows those keys. Rationale: BR-010, scrolling must not change what gets approved.
- BR-033: The list follows a message only while that message is being written and has the focus, and never after the user has scrolled away from its end. Rationale: FR-025 and BR-026, following must not take away what the user is reading.
- BR-034: Nothing from a menu of suggestions or starting options is sent before the user sends it. Rationale: FR-023 and FR-024, a prompt can make Claude act, so choosing one by accident must be harmless.

## UC-004 Switch the approval mode

### Actor
User

### Goal
Change how much Claude may do without asking.

### Covers
FR-006

### Preconditions
- A session is open.

### Main flow
1. The user opens the approval mode control, which shows the current mode.
2. The page shows Ask first, Accept edits, Plan and Auto, each with a short explanation.
3. The user selects a mode.
4. The page shows the new mode, and Claude's next request follows it.

### Alternative flows
- 2a. Auto is not available, because the current model does not support it or the Claude settings turn it off: the page shows Auto as unavailable with the reason, and it cannot be selected.
- 3a. A request is already waiting for approval: its card stays and still needs an answer; the new mode applies to later requests.
- 4a. The server cannot change the mode: the page says so and keeps showing the mode that is really active.
- 4b. Auto is active and stops being available, for example because the user switches to a model that does not support it: the mode becomes Ask first and the page says why.

### Postconditions
- The mode shown on the page is the mode the server applies.

### Business rules
- BR-014: Only the user changes the approval mode; Claude cannot. Rationale: otherwise Claude could approve its own actions.
- BR-015: In Accept edits, Claude's commands still ask for approval. Rationale: a command can do far more than change files in the project.
- BR-016: Changing the mode never approves a request that is already waiting. Rationale: C-005, only a direct answer counts as consent.
- BR-037: In Auto, every command and file change that runs without a card is shown in the conversation, and so is every action that was blocked. Rationale: FR-006, the user must be able to see afterward what Claude did.
- BR-038: In Auto, an action that the safety check blocks or gives no verdict on never runs unless the user approves it on a card. Rationale: a missing verdict must not count as consent, as in C-005.
- BR-039: If Auto stops being available, the mode always becomes Ask first. This is the only mode change that the user does not make directly. Rationale: BR-014 and C-004, the app may only ever become stricter by itself.

## UC-005 Switch the model or effort

### Actor
User

### Goal
Match the model and the effort to the task at hand.

### Covers
FR-014, FR-015, FR-017

### Preconditions
- A session is open.

### Main flow
1. The user opens the model control or the effort control, which shows the current choice.
2. The page shows the available models, or the effort levels the current model supports.
3. The user selects one.
4. The page shows the new choice, Claude's next response uses it, and the app remembers it.

### Alternative flows
- 2a. The current model has no effort levels: the effort control is disabled and says why.
- 3a. Claude is working: its current response is not interrupted; the new choice applies from its next response.
- 3b. The newly selected model does not support the current effort level: the page switches to a level the model does support and shows which one.
- 3c. The user selects "Use Claude default": the app forgets the remembered choice and uses the one from the Claude settings.
- 4a. The model or effort cannot be changed: the page says so and keeps showing what is really active.

### Postconditions
- The model and effort shown on the page are the ones Claude uses.
- The conversation so far is kept.
- Fresh and reopened sessions, in every project, start with the remembered choice.

### Business rules
- BR-020: Only choices that really work are offered: the models available to the user's account and the effort levels the current model supports. Rationale: FR-014 and FR-015.
- BR-021: The page never shows a model or effort other than the one in use. Rationale: both affect usage and quality, so the user must be able to trust the display.
- BR-023: Without a remembered choice, the model and effort follow the Claude settings, including later changes to them. Rationale: FR-017.
- BR-024: A choice made on the page is never written to the Claude settings. Rationale: C-010, the Claude CLI must not change along with it.

## UC-006 Answer Claude's question

### Actor
User

### Goal
Answer a question from Claude quickly, by choosing an option or in the user's own words.

### Covers
FR-019, FR-022

### Preconditions
- Claude is working on a prompt.

### Main flow
1. Claude asks a question and offers two to four options.
2. The page adds a card directly beneath the input, showing the question and its options as a menu, each with its explanation, and "Something else" as the last one. The first option is marked with `>`. The input is labeled "Reply to the question below", and the sidebar shows that Claude asks something.
3. The user moves the mark with the arrow keys and presses Enter, presses the number of an option, or clicks one.
4. The page shows the question with the chosen answer in the list.
5. Claude continues with the answer.

### Alternative flows
- 1a. Claude asks several questions at once, at most four: the card shows them one after another, with how many there are. The user can go back to an earlier one, and Claude gets all answers together after the last.
- 1b. An approval card or another question is already waiting: the new card appears beneath it, and the keys belong to the first card until it is answered.
- 2a. The input already contains text when the question appears: the page sets it aside, together with what the user is still typing at that moment, and puts it back once the question is answered or dismissed.
- 3a. The user types an answer in the input and sends it: that text is the answer. Choosing "Something else" puts the cursor in the input.
- 3b. The question allows several answers: Space or a click selects and deselects options, and Enter confirms the selection.
- 3c. The user presses Esc or stops Claude: the question is marked as dismissed, and Claude stops and waits for the next prompt, as after a decline.
- 3d. The page is closed or loses its connection before the user answers: the question counts as dismissed and Claude stops.

### Postconditions
- Claude has continued with the user's own answer, or has stopped.

### Business rules
- BR-035: Only an option the user chooses or an answer they send while the question is open counts as an answer. Claude never gets an answer the user did not give, and queued input or text that was set aside is never used as one. Rationale: FR-022, C-005 and BR-018.
- BR-036: The keys of a menu work only while the input is empty. When a question appears while the user is typing, its keys start working after half a second without typing. Rationale: FR-022, a key meant for a sentence must not choose an option.

## Open questions

- [x] Can you send Claude a prompt while a typed command is still running? Answer: yes, it is queued, as in the CLI (UC-003, 1a). A command that keeps running can be moved to the background (UC-002, 4d).
- [x] What happens when you press Enter while Claude is still working? Answer: a prompt is queued and picked up as soon as possible (UC-003, 2b). A typed command is queued until Claude is done, as in the CLI (UC-002, 1b).
- [x] What should Claude do after you decline a request? Answer: stop and wait for the next prompt (UC-003, 5a).
- [x] Should you also be able to stop Claude itself, not just a running command? Answer: yes, one Stop control ends Claude's whole turn, including any command it is running (FR-004; UC-003, 2c).
- [x] How much of a long command output should Claude get? Answer: the same as in the CLI (BR-022). The CLI documents these limits for Claude's own commands and does not say whether they hold for typed ones; here they apply to both.
- [x] What happens to running work when the page is closed or reloaded? Answer: everything stops, but the browser warns first (BR-009; UC-002, 4c).
- [x] What happens to queued input when you stop Claude? Answer: it gets its turn next, as in the CLI. To prevent that, take it back first (UC-003, 1b and 2c).
- [x] Does Claude respond by itself when a typed command ends? Answer: no, it waits for the next prompt (FR-008, BR-013). This differs from the CLI, where it does by default; here most typed commands are plain terminal use, and the output should not leave the machine unasked.
- [x] Do harmless shell commands and blocked actions behave as in the CLI? Answer: no. Every shell command gets a card, and an action the settings block can show one too (3a and 3d). The reasons are listed under C-011 in the requirements.
- [x] What happens when you dismiss a question with Esc? Answer: Claude stops and waits for the next prompt, as in the CLI (UC-006, 3c).
- [x] Does a question need approval, or an approval mode? Answer: no. It changes nothing, so Claude can ask in every mode, as in the CLI (UC-006).
