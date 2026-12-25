---
feature: cli-commands
status: approved
---

# Requirements: CLI commands — run shell commands from the page and continue earlier sessions

## Functional requirements

### FR-001 Run a typed shell command
As a user, I want input that starts with `!` to run directly in a shell instead of going to Claude, so that I can use the page as a terminal.
Rationale: the app is meant to be a "terminal++". A typed command needs no approval, because typing it is the approval.

### FR-002 Terminal-style command output
As a user, I want each command to appear as a terminal-style block in the newest-first list, showing the command, its output as it arrives and its exit code, so that I can follow it as I would in a terminal.
Rationale: the same block is used for typed commands and for commands Claude runs, so both read the same way.

### FR-003 One continuing shell
As a user, I want all typed commands in an open session to share one shell, so that a changed folder or environment variable still applies to my next command.
Rationale: without this, `!cd client` followed by `!npm test` would run in the wrong folder. On Windows the shell is PowerShell. It starts in the project folder.

### FR-004 Stop a command or Claude
As a user, I want to stop a running typed command, and to stop Claude while it is working, so that neither can block the session or carry on in the wrong direction. Stopping Claude also ends any command it is running.
Rationale: a terminal offers Ctrl+C, and the Claude CLI can be interrupted at any moment.

### FR-005 Approve or decline what Claude wants to do
As a user, I want Claude's request to run a command or change a file to appear as a card with Approve and Decline, so that nothing happens until I decide. After a decline Claude stops and waits for my next prompt.
Rationale: replaces the automatic denial from the unshrimp feature (its C-003 and C-005). The card follows Draft 2 of the design.

### FR-006 Switch the approval mode
As a user, I want a visible control to switch between Ask first, Accept edits, Plan and Auto, so that I choose the level of risk myself. In Auto, Claude works without asking, while a safety check judges its actions and blocks the risky ones.
Rationale: requested by the reviewer, with the safest setting as the default (see C-004). A mode that runs everything without any check is left out on purpose. Auto is the CLI's own auto mode, so the check is Claude's and not something this app judges itself. It can misjudge an action, so it reduces the risk but does not remove it.

### FR-007 Claude remembers the session
As a user, I want Claude to remember the earlier prompts, replies and actions in the open session, so that a follow-up such as "commit that" works.
Rationale: today every prompt starts a new conversation.

### FR-008 Claude sees typed commands
As a user, I want Claude to know which commands I typed in this session and what they printed, so that I can run `!npm test` and then ask "fix this". The page shows that this output is shared with Claude.
Rationale: without it I would have to paste the output myself. The notice matters because output can contain secrets.

### FR-009 Start screen with earlier sessions
As a user, I want starting a new session to show a list of this project's earlier sessions and a button for a fresh one, so that I can choose between continuing and starting over. The list shows the most recent first, each with its title and when it was last used. It includes sessions started in the normal Claude CLI in the same folder.
Rationale: requested by the reviewer. There is no design for this screen yet; it follows the theme of the existing drafts.

### FR-010 Continue an earlier session
As a user, I want to open an earlier session and see its prompts, replies and commands, newest first, so that I can continue where I left off.
Rationale: a list of sessions is only useful if opening one restores both what I see and what Claude remembers.

### FR-011 Confirm before leaving a busy session
As a user, I want to be asked for confirmation when I switch sessions, or close or reload the page, while Claude is working, a command is running or a request is waiting for approval, so that I do not lose work by accident. If I confirm, everything that is running stops and the request is declined.
Rationale: only one session is open at a time (C-007), so nothing keeps running unseen in the background.

### FR-012 Project setup works as in the CLI
As a user, I want the project's and my own `CLAUDE.md`, hooks, skills and MCP servers to work as they do in the Claude CLI, so that Claude follows the same instructions and routines here. A skill can be started by typing `/` and its name.
Rationale: without this the page cannot replace a CLI session; the AIUP routine itself depends on `CLAUDE.md`, a hook and a skill. Hooks run by themselves without a card, as in the CLI, because the user configured them.

### FR-013 Send input while something is running
As a user, I want to send prompts and typed commands while Claude is working or a typed command is running, so that I do not have to wait before I can continue. The page shows them as queued, handles them in order, and lets me take one back into the input before its turn.
Rationale: the CLI works this way. A queued prompt can reach Claude in the middle of its work, so it also serves to correct Claude.

### FR-014 Switch the model
As a user, I want a visible control that shows the current model and lets me choose another one during a session, so that I can match the model to the task.
Rationale: the CLI offers this through `/model`.

### FR-015 Switch the effort
As a user, I want a visible control that shows the current effort level and lets me choose another one during a session, so that I can trade speed and usage against thoroughness.
Rationale: requested by the reviewer. The available levels depend on the model.

### FR-016 Move a typed command to the background
As a user, I want to move a running typed command to the background, so that a dev server such as `!npm run dev` keeps running while I continue. Its block keeps showing new output and can still be stopped.
Rationale: the CLI offers this with Ctrl+B. Without it, such a command would hold up the queue (FR-013) until it is stopped.

### FR-017 Remember the model and effort
As a user, I want the page to follow my Claude settings for the model and effort until I choose something else, and then to remember my choice for every session and project, so that I do not have to set it each time. "Use Claude default" clears the remembered choice.
Rationale: requested by the reviewer. The choice is kept in a settings file of the app itself (see C-010).

### FR-018 Look of the design drafts
As a user, I want the whole page to look like Draft 2 of the design, so that the new parts and the existing ones form one whole. This includes its colors and fonts, the message box with its block-shaped cursor, in which Shift+Enter starts a new line, and the "Jump to newest" button.
Rationale: requested by the reviewer. Unlike in the drafts, the message box has no "Message" label, because its purpose is clear without one; it gets a label only while Claude asks something (FR-022). Parts the drafts do not show, such as the start screen and the mode, model and effort controls, follow the same theme. The fonts come with the app, so opening the page makes no request to another website.

### FR-019 Sidebar with the open session
As a user, I want a sidebar that shows the open session with its title and status, and a button for a new session, so that I can always see what is going on and get to the start screen. The status shows whether Claude is working, waits for my approval, asks me something, is done or had an error.
Rationale: the sidebar is a defining part of the design drafts. For now it holds one session (C-007).

### FR-020 Scrolling moves from message to message
As a user, I want scrolling to move a visible focus from message to message, so that I never end up somewhere halfway:
- **Scrolling down** focuses the next message. If that message is completely visible, the list stays where it is, so short messages remain stacked beneath each other. If part of it is out of view, it snaps to the top of the list.
- **Scrolling up** focuses the previous message and always snaps it to the top of the list. A long message snaps with its bottom to the bottom of the list instead, so that I arrive at its end and can read upwards from there.

A snap is one smooth movement of 250 ms. A long message can be scrolled through freely. After I have done that, its top and bottom hold me until I have kept scrolling in place for a moment (400 ms), so that I do not leave it by accident. Gentle scrolling is enough: how hard or how far I scroll does not matter.
Rationale: requested by the reviewer. The hold applies only after scrolling freely inside the message, so that it does not slow down turning back right after arriving at a long message.

### FR-021 Dividers between messages
As a user, I want an orange horizontal line between messages, so that I can easily tell them apart.
Rationale: requested by the reviewer. The line uses the orange that the page already uses for its accents (FR-018).

### FR-022 Answer Claude's question by choosing an option
As a user, I want Claude's questions to appear as a card with options to choose from, like the dialogue in a video game, so that I can answer with one key or click. Each option has a short explanation, and Claude can mark one as recommended. I can always type my own answer instead.
Rationale: requested by the reviewer. The card follows Draft 3 of the design, and the CLI asks its questions in the same way.

### FR-023 A suggested next prompt
As a user, I want to see a suggestion for my next prompt after Claude's reply, such as `> run the tests`, so that I know how I could go on. Choosing it puts it in the input, where I can change it before sending.
Rationale: requested by the reviewer. The Agent SDK predicts at most one prompt per reply, at almost no extra cost, and sometimes none. Several suggestions would need an extra request to Claude after each reply.

### FR-024 Starting options in an empty session
As a user, I want an empty session to offer a few starting options, so that I can see what the app can do: "Explain this project", "Suggest what to work on next" and "Run a command with !".
Rationale: requested by the reviewer. The options are fixed, so they cost nothing and appear at once. Continuing an earlier session is not among them, because the start screen already offers it (FR-009).

### FR-025 Follow a message while it is being written
As a user, I want the list to scroll along when the message being written reaches the bottom of the list, so that I always see the newest line without scrolling. As soon as I scroll up, the list stops following, so that I can read in peace.
Rationale: requested by the reviewer. A terminal does the same with output that arrives.

## Non-functional requirements

### NFR-001 Live output
New command output is visible on the page within 200 ms of the command producing it, measured on the machine running the server.
Rationale: output that arrives in large delayed blocks does not feel like a terminal.

## Constraints

### C-001 Reachable from this machine only
The server listens on the loopback address only. It is not reachable from any other device on the network.
Rationale: today it listens on all network interfaces. Once it can run commands, anyone on the same network could run them on this machine.

### C-002 Connections from its own page only
The server accepts a websocket connection only when its origin is the app's own page, or the local development page while developing. Any other origin, or none, is refused before a message is read.
Rationale: C-001 is not enough on its own. A website open in the user's browser can also connect to a server on the same machine.

### C-003 The app decides on approvals, not the host's Claude settings
The app always sets the approval mode itself. Nothing in the Claude settings on the machine approves an action: not a default mode, not an "always allow" rule and not a hook. A setting or hook that blocks an action still counts.
Auto is a partial exception. There the app makes sure that "always allow" rules for shell commands do not skip the safety check. Other "always allow" rules, and hooks in the settings files that approve an action, do count, as in the CLI, because the Agent SDK offers no way to ignore them in this mode.
Rationale: PR #1 fixed a case where host settings approved a destructive action before the app could deny it. That fix is on master but not yet on `feature/react-client`, and must be there before this feature starts. Setting the mode does not switch off "always allow" rules, so those need their own handling. The settings cannot simply be ignored, because FR-012 needs them.

### C-004 Ask first is the default
Every fresh or reopened session begins in Ask first, and so does every page load. In this mode Claude's commands and file changes wait for approval; only its built-in read-only actions, such as reading and searching files, run without asking. Every shell command asks, even a harmless one such as `ls`. This also holds when the Claude settings make Auto the default mode for the CLI.
Rationale: the reviewer asked for the safest setting as the default. A riskier mode must be a deliberate choice each time, so the mode is never remembered, unlike the model and effort (FR-017).

### C-005 An unanswered request never runs
A request waits until the user answers. If the page disconnects or the server stops first, it counts as declined.
Rationale: losing the connection must never be read as consent.

### C-006 Claude stays behind the Agent SDK
Claude is still reached only through the Agent SDK. The shell for typed commands is a separate part of the server next to it.
Rationale: the SDK already supports approvals and mode switching, so replacing it would mean rebuilding both.

### C-007 One open session at a time
One session is open at a time, and all sessions belong to the project folder. Several live sessions in the sidebar and the Git view are out of scope.
Rationale: each is planned as a later feature. Choosing an earlier session (FR-009) does not need sessions running side by side.

### C-008 No interactive programs
Commands that ask for input while running, such as `npm init`, and full-screen programs, such as `vim`, are not supported. They can be stopped (FR-004).
Rationale: they need a separate terminal panel, because they do not fit in a newest-first list of blocks. That panel is planned for later.

### C-009 No other CLI commands
Commands that control the Claude CLI itself, such as `/config` or `/help`, are out of scope. Skills are not affected (FR-012).
Rationale: the approval mode, model and effort have their own controls; the rest is not needed for everyday work.

### C-010 The Claude settings are never changed
The app reads the Claude settings but never writes to them. Its own settings live in `~/.unshrimp/settings.json`. Long output of typed commands, which Claude may want to read (FR-008), is kept in `~/.unshrimp/outputs` for 30 days.
Rationale: a choice made here would otherwise become the default in the Claude CLI too, and a mistake in that file could break the user's hooks and permission rules.

### C-011 The Claude CLI is the reference
Where these documents leave behavior open, the app does what the Claude CLI does, and the choice is recorded here.
Rationale: the app has to stand in for a CLI session, so the least surprising behavior is the familiar one.

Deliberate differences from the CLI:
- **Every shell command from Claude needs approval, except in Auto.** The CLI runs harmless commands such as `ls` without asking. The Agent SDK does not tell the app which commands those are, and judging that itself could let a harmful one through (C-004).
- **An action that the Claude settings block can still show a card.** The CLI blocks it without asking. The app has to ask before Claude checks its hooks and rules, because a hook could otherwise approve the action while the card is open (C-003). The action never runs, even after approval, and the page then says it was blocked.
- **Claude does not respond by itself when a typed command ends.** The CLI does by default. Here the output leaves the machine only with the next prompt (FR-008).
- **Scrolling moves from message to message.** The CLI leaves scrolling to the terminal, which moves freely (FR-020).
- **A suggested prompt is never sent with one key.** In the CLI, Enter in an empty input sends the suggestion at once. Here it only fills the input, because a prompt can make Claude act (FR-023).
- **Text the user was typing is kept safe from a question.** The page sets it aside while the question is open and ignores keys that were still being typed when the question appeared (FR-022).
- **Claude cannot leave its own commands running in the background.** In the CLI it can. Here a command of Claude runs until it ends or is stopped, so nothing keeps running unnoticed. Only the user can move a typed command to the background (FR-016).
- **A session never starts in Auto.** The CLI can start in it by default. Here it always takes a deliberate choice (C-004).
- **Accept edits asks for more files.** Files outside the project folder and files that can make programs run, such as those in `.git`, `.claude` and `.vscode`, still get a card (FR-006).

Limits of this version:
- **Typed commands do not load the PowerShell profile.** After a command is stopped or moved to the background, later commands run in a new shell. It keeps the folder and the environment variables, but not PowerShell's own variables such as `$name` (FR-003).
- **A reopened session shows less about old commands.** A successful command of Claude is marked as ended, without its exit code, and very long output is shown as the preview that Claude got. The rest is not stored with the session (FR-010).

## Glossary

- **Typed command**: input starting with `!`, run in the shell without involving Claude.
- **Claude's command**: a command Claude asks to run while answering a prompt.
- **Session**: one conversation with Claude, including the commands run in it. It can be reopened later.
- **Start screen**: the view shown in the content area before a session is open, described in FR-009.
- **Project folder**: the folder the server was started from.
- **Approval mode**: the setting that decides which of Claude's actions need the user's approval.
- **Ask first**: the default approval mode, described in C-004.
- **Accept edits**: approval mode in which Claude's file changes run without asking, while its commands still ask.
- **Plan**: approval mode in which Claude reads and proposes, but changes no files. If it wants to run a command, it still asks.
- **Auto**: approval mode in which Claude's file changes and commands run without asking, unless the safety check blocks them or leaves the decision to the user.
- **Safety check**: the check by Claude Code that judges actions in Auto. It looks for actions that are risky, go beyond what the user asked, or follow hostile text that Claude read. Its model calls can count toward the user's usage.
- **Effort**: how much work Claude puts into an answer. Higher levels are slower and use more tokens.
- **Queued input**: a prompt or typed command sent while something was running, whose turn has not come yet.
- **Focused message**: the message the user has scrolled to. It has a slightly lighter background and an orange bar along its left edge.
- **Long message**: a message that is taller than the visible part of the list.
- **One scroll**: one continuous movement of the mouse wheel, touchpad or finger, including the part where it slows down by itself, or one press of a scrolling key.
- **Scrolling in place**: scrolling on in the same direction while the list is held at the top or bottom of a long message, so that nothing moves.
- **Menu**: a list of options marked with `>`, used for Claude's questions, the suggested prompt and the starting options.
- **Loopback address**: the network address a machine uses to reach itself (`127.0.0.1`); other devices cannot connect to it.
- **Origin**: the address of the web page that opens a connection, reported by the browser.

## Open questions

- [x] Which approval modes should the switch offer? Answer: Ask first, Accept edits, Plan and Auto. "Run everything", without any check, is left out (FR-006).
- [x] Should "always allow" rules in your own Claude settings count in Ask first? Answer: no, the card always appears (C-003).
- [x] Should Claude remember earlier prompts? Answer: yes (FR-007), and earlier sessions can be browsed and continued from a start screen that also offers a fresh session (FR-009, FR-010).
- [x] Should Claude see your typed commands and their output? Answer: yes, and the page shows that the output is shared (FR-008).
- [x] Which shell runs typed commands on Windows, and in which folder does it start? Answer: PowerShell, in the folder the server was started from (FR-003).
- [x] Should you be able to answer a command that asks for input, such as `npm init`? Answer: not in this feature (C-008).
- [x] Should the list also show sessions you started in the normal Claude CLI in the same folder? Answer: yes (FR-009).
- [x] What happens to a running command or an open approval card when you switch to another session? Answer: the page asks for confirmation, then stops the command and declines the request (FR-011).
- [x] Does this feature need to stand in for a normal Claude CLI session? Answer: for most everyday work, yes. That adds project setup, stopping Claude, queued input, and model and effort switches (FR-004, FR-012 to FR-015).
- [x] Which model and effort does a session start with? Answer: those from the Claude settings, until the user switches. The app then remembers the choice in its own file and leaves the Claude settings alone (FR-017, C-010).
- [x] How can a dev server keep running if later input waits for it? Answer: as in the CLI, by moving it to the background (FR-016).
- [x] Is the look of the design drafts part of this feature? Answer: yes, for the whole page (FR-018), with a sidebar that shows the open session (FR-019). Several live sessions and the Git view stay out of scope (C-007). The restyle is built first, so that it can be reviewed in the browser before the rest.
- [x] What counts as one message when snapping (FR-020)? Answer: a reply together with the prompt beneath it is one stop, and an approval card or a typed command's block is a stop of its own. If prompts were stops too, every other scroll would move by only a line or two.
- [x] Where does a long message stop when scrolling up to it (FR-020)? Answer: with its bottom at the bottom of the list, just above the fade, so that its last line is readable. Moving up past it therefore means scrolling through it, and its top then holds as usual.
- [x] What ends the hold at the edge of a long message (FR-020)? Answer: scrolling in place for 400 ms. This replaces two separate scrolls within a second, which took too much force. The time is a first choice, to be adjusted after trying it.
- [x] Where do the options and suggestions come from? Answer: Claude's questions bring their own options (FR-022), the Agent SDK predicts one next prompt per reply (FR-023), and the starting options are fixed (FR-024).
- [x] Which way does the list follow a growing reply, now that the newest message is at the top (FR-025)? Answer: a short reply grows downward without the list moving. Once its message reaches the bottom of the list, the list keeps the end of that message there, just above the fade. The prompt that belongs to the reply stays visible beneath it.
