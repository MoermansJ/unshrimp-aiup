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

### FR-004 Stop a running command
As a user, I want to stop a running command, so that a hanging or long-running command does not block the session.
Rationale: a terminal offers Ctrl+C; dev servers and watchers never end by themselves.

### FR-005 Approve or decline what Claude wants to do
As a user, I want Claude's request to run a command or change a file to appear as a card with Approve and Decline, so that nothing happens until I decide.
Rationale: replaces the automatic denial from the unshrimp feature (its C-003 and C-005). The card follows Draft 2 of the design.

### FR-006 Switch the approval mode
As a user, I want a visible control to switch between Ask first, Accept edits and Plan, so that I choose the level of risk myself.
Rationale: requested by the reviewer, with the safest setting as the default (see C-004). A mode that runs everything without asking is left out on purpose.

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
As a user, I want to be asked for confirmation when I switch sessions while a command is running or a request is waiting for approval, so that I do not lose work by accident. If I confirm, the command stops and the request is declined.
Rationale: only one session is open at a time (C-007), so nothing keeps running unseen in the background.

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
The app always sets the approval mode itself. Nothing in the Claude settings on the machine approves an action: not a default mode, and not an "always allow" rule.
Rationale: PR #1 fixed a case where host settings approved a destructive action before the app could deny it. That fix is on master but not yet on `feature/react-client`, and must be there before this feature starts. Setting the mode does not switch off "always allow" rules, so those need their own handling.

### C-004 Ask first is the default
Every fresh or reopened session begins in Ask first, and so does every page load. In this mode Claude's commands and file changes wait for approval; only its built-in read-only actions run without asking.
Rationale: the reviewer asked for the safest setting as the default. A riskier mode must be a deliberate choice each time.

### C-005 An unanswered request never runs
A request waits until the user answers. If the page disconnects or the server stops first, it counts as declined.
Rationale: losing the connection must never be read as consent.

### C-006 Claude stays behind the Agent SDK
Claude is still reached only through the Agent SDK. The shell for typed commands is a separate part of the server next to it.
Rationale: the SDK already supports approvals and mode switching, so replacing it would mean rebuilding both.

### C-007 One open session at a time
One session is open at a time, and all sessions belong to the project folder. The sessions sidebar with several live sessions, agent questions and the Git view are out of scope.
Rationale: each is planned as a later feature. Choosing an earlier session (FR-009) does not need sessions running side by side.

### C-008 No interactive programs
Commands that ask for input while running, such as `npm init`, and full-screen programs, such as `vim`, are not supported. They can be stopped (FR-004).
Rationale: they need a separate terminal panel, because they do not fit in a newest-first list of blocks. That panel is planned for later.

## Glossary

- **Typed command**: input starting with `!`, run in the shell without involving Claude.
- **Claude's command**: a command Claude asks to run while answering a prompt.
- **Session**: one conversation with Claude, including the commands run in it. It can be reopened later.
- **Start screen**: the view shown in the content area before a session is open, described in FR-009.
- **Project folder**: the folder the server was started from.
- **Approval mode**: the setting that decides which of Claude's actions need the user's approval.
- **Ask first**: the default approval mode, described in C-004.
- **Accept edits**: approval mode in which Claude's file changes run without asking, while its commands still ask.
- **Plan**: approval mode in which Claude reads and proposes, but changes nothing.
- **Loopback address**: the network address a machine uses to reach itself (`127.0.0.1`); other devices cannot connect to it.
- **Origin**: the address of the web page that opens a connection, reported by the browser.

## Open questions

- [x] Which approval modes should the switch offer? Answer: Ask first, Accept edits and Plan. "Run everything" is left out (FR-006).
- [x] Should "always allow" rules in your own Claude settings count in Ask first? Answer: no, the card always appears (C-003).
- [x] Should Claude remember earlier prompts? Answer: yes (FR-007), and earlier sessions can be browsed and continued from a start screen that also offers a fresh session (FR-009, FR-010).
- [x] Should Claude see your typed commands and their output? Answer: yes, and the page shows that the output is shared (FR-008).
- [x] Which shell runs typed commands on Windows, and in which folder does it start? Answer: PowerShell, in the folder the server was started from (FR-003).
- [x] Should you be able to answer a command that asks for input, such as `npm init`? Answer: not in this feature (C-008).
- [x] Should the list also show sessions you started in the normal Claude CLI in the same folder? Answer: yes (FR-009).
- [x] What happens to a running command or an open approval card when you switch to another session? Answer: the page asks for confirmation, then stops the command and declines the request (FR-011).
