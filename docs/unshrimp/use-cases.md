---
feature: unshrimp
status: approved
---

# Use cases: Unshrimp — a top-input, newest-first wrapper for Claude CLI

## UC-001 Send a prompt and watch the reply stream in, newest first

### Actor

User

### Goal

Type a prompt into the fixed top input and watch Claude's reply appear and grow directly beneath it, with every earlier exchange pushed further down the page.

### Covers

FR-001, FR-002, FR-003

### Preconditions

- The page is loaded and its websocket connection to the server is open.
- The input box at the top of the page is empty and focused (or can be focused by the user).
- Zero or more earlier exchanges may already be shown below the input.

### Main flow

1. The user types a prompt into the top input box.
2. The user presses Enter.
3. The page sends the prompt to the server over the websocket and clears the input.
4. The page inserts a new exchange directly beneath the input, pushing every earlier exchange further down, and marks it as awaiting a reply.
5. The server passes the prompt to Claude using the Agent SDK.
6. The server streams reply events back to the page as Claude generates them.
7. The page renders each incoming chunk into the new exchange's reply as it arrives, so the text grows incrementally in place.
8. The stream ends; the page marks the exchange as complete.

### Alternative flows

- 2a. The input is empty when Enter is pressed: nothing is sent, no exchange is inserted, and the input stays focused.
- 6a. The prompt causes Claude to attempt a tool call that needs approval: the server auto-denies it instead of forwarding the prompt for a normal reply, and the page renders the exchange as a denial (step 7 does not stream reply text).

### Postconditions

- The exchange from this prompt is the newest entry, directly beneath the input.
- Every exchange that existed before this one is unchanged except for its position, further down the page than before.

### Business rules

- BR-001: A new exchange is always inserted directly beneath the input, and every existing exchange moves down to make room — never the other way around. Rationale: FR-002, the literal inversion this wrapper exists to provide.
- BR-002: While a reply streams, each incoming chunk updates only the newest exchange; no earlier exchange re-renders or moves while a reply is in progress. Rationale: FR-003 — streaming must never be mistaken for a jump back to an older exchange.
- BR-003: A tool call that needs approval is auto-denied by the server and shown in the page as a denial, never left waiting and never dropped silently. Rationale: C-003 and C-005 — no approval UI exists yet, but the demo must neither hang nor fail invisibly.

## Open questions
