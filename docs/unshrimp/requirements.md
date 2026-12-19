---
feature: unshrimp
status: approved
---

# Requirements: Unshrimp — a top-input, newest-first wrapper for Claude CLI

## Functional requirements

### FR-001 Fixed top-line input

As a user, I want an input box fixed at the top of the page where I type my prompt and press Enter to send it, so that composing a new message never requires scrolling, unlike the standard CLI's bottom-anchored input.
Rationale: this is the literal inversion the wrapper exists to provide.

### FR-002 Newest-first message ordering

As a user, I want each new exchange to appear directly beneath the input box, pushing every earlier exchange further down the page, so that the conversation reads like a book with the newest entry always on top.
Rationale: the core goal — the current CLI pushes new messages up and away from the input; this wrapper reverses that.

### FR-003 Streamed reply rendering

As a user, I want Claude's reply to appear incrementally as it is generated, not only once the full response is ready, so that I get the same "watching it type" feedback the normal CLI gives.
Rationale: without this, newest-first ordering would feel like waiting on a blank page instead of watching a live reply.

## Non-functional requirements

No performance targets are set for this proof of concept. See Open questions.

## Constraints

### C-001 No Electron, no bundled Chromium

The page must run in an ordinary browser tab; it must not require Electron or any bundled Chromium runtime to be usable.
Rationale: the wrapper is meant to be lightweight to start with. Tauri (using the system's own webview) is the option to revisit only if a desktop window is wanted later — this feature does not need to build that.

### C-002 Single page, single conversation, no tabs

This feature implements exactly one page with exactly one ongoing conversation. No tabs for multiple CLI processes.
Rationale: explicit MVP scope boundary — tabs for other processes come after this works.

### C-003 Permission/approval prompts are out of scope for this feature

This feature does not build any UI for showing or answering Claude's approval prompts. It targets prompts that produce a plain streamed text reply with no tool call that needs approval.
Rationale: the source design explicitly defers "permission dialogs" to after the core interaction works. Handling approvals is real, required work (headless Agent SDK use suppresses the CLI's own approval UI entirely) — it is deferred to a later feature, not dropped, and what the server should do if an unapproved tool call is attempted during this feature's demo is an open question below, not silently decided here.

### C-004 Server is the only part that talks to Claude

A small Node and TypeScript server is the only component that communicates with Claude, using the Agent SDK. The page talks only to this server, over a websocket, sending prompts and receiving streamed events back.
Rationale: agreed architecture — avoids parsing the interactive CLI's terminal output directly. Clarified during implementation: the Agent SDK itself bundles and spawns its own native Claude Code binary as a subprocess per call — it is not a pure HTTP API client — but it talks to that subprocess over a structured JSON protocol, never by parsing terminal/ANSI text, which is the actual thing this constraint guards against. The SDK remains the right choice; see Open questions.

### C-005 Auto-deny any tool call that needs approval

If a prompt sent during this feature triggers a tool call that requires approval, the server auto-denies it rather than blocking indefinitely, and the page shows that the call was denied rather than failing silently.
Rationale: approval UI is explicitly out of scope for this POC (C-003); a real approval flow is real, required work for a later feature, not something to fake here.

## Glossary

- **Wrapper**: the combination of the Node/TypeScript server and the page it serves, together replacing direct use of the Claude CLI for this proof of concept.
- **Newest-first**: the newest exchange renders closest to the input, with older exchanges pushed down — the opposite of a normal chat log or terminal scrollback.
- **Agent SDK**: the library the server uses to talk to Claude, as opposed to parsing the terminal output of an interactively-run `claude` CLI session. It bundles and spawns its own native Claude Code binary as a subprocess per call, communicating with it over a structured JSON protocol rather than terminal text.
- **Approval prompt**: a pause where Claude asks for permission before taking an action (e.g. running a command); out of scope for this feature per C-003.

## Open questions

- [x] How should approval/permission prompts look in the page, once handling them is in scope for a later feature? Answer: deferred — out of scope for this feature, to be designed when that later feature starts.
- [x] Is a spawned CLI process needed as a fallback to the Agent SDK for anything the SDK itself can't cover? Answer: not for this feature's scope. The Agent SDK's streaming query API fully covers "send a prompt, stream back a plain text reply" (FR-001–FR-003); it has no gap here to fall back around. The known places a CLI fallback could matter later — interactive OAuth login/credential setup, or CLI-only slash commands/conveniences not exposed by the SDK — don't apply to this feature and aren't decided now; revisit only if a later feature actually needs one of them.
- [x] If a prompt sent during this feature's own demo happens to trigger a tool call that needs approval (before any approval UI exists), what should the server do — block waiting indefinitely, error out visibly, or auto-deny? Answer: auto-deny, visibly (see C-005). Real approval handling is built in a later feature, not simulated here.
- [x] Does "using the Agent SDK directly rather than spawning the Claude CLI process" rule out the Agent SDK, now that implementation confirmed it bundles and spawns its own native binary subprocess per call? Answer: no. The subprocess communicates over a structured JSON protocol, not by parsing interactive terminal output, which is what C-004 actually guards against (see revised C-004). No architecture change needed; C-004's wording was corrected for precision instead.
