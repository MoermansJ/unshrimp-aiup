---
feature: unshrimp
status: approved
---

# Test scenarios: Unshrimp — a top-input, newest-first wrapper for Claude CLI

## TS-001 A new prompt is inserted beneath the input, pushing the earlier exchange down

### Covers

UC-001, main flow

### Proves

BR-001

### Scenario

- Given the page already shows one earlier exchange, "What's 2+2?" with reply "4.", directly beneath the input
- When the user types "What's the capital of France?" into the top input and presses Enter
- Then a new exchange for "What's the capital of France?" appears directly beneath the input, and the "What's 2+2?" exchange is now the second item, further down the page than before

## TS-002 A streaming reply grows only the newest exchange

### Covers

UC-001, main flow

### Proves

BR-002

### Scenario

- Given the exchange for "What's the capital of France?" was just inserted beneath the input and is awaiting a reply, with the earlier exchange "What's 2+2?" / "4." positioned below it
- When the server streams the reply in three chunks, one after another: "Paris", " is the capital", " of France."
- Then after each chunk the newest exchange's reply text grows in place — first "Paris", then "Paris is the capital", then "Paris is the capital of France." — while the "What's 2+2?" exchange's text and position never change

## TS-003 Pressing Enter on an empty input inserts nothing

### Covers

UC-001, alternative flow 2a

### Proves

BR-001

### Scenario

- Given the top input is empty and the page shows one exchange, "What's 2+2?" / "4.", beneath it
- When the user presses Enter without typing anything
- Then no new exchange is inserted, the "What's 2+2?" exchange stays in the same position, and the input remains empty and focused

## TS-004 A tool call that needs approval is auto-denied and shown as a denial

### Covers

UC-001, alternative flow 6a

### Proves

BR-003

### Scenario

- Given the top input is empty and no earlier exchanges are shown on the page
- When the user types "Delete the package.json file in this folder" and presses Enter, and Claude's reply to that prompt is a tool call that requires approval
- Then the server auto-denies the tool call immediately instead of waiting, and the newest exchange beneath the input shows a denial message instead of streamed reply text

## Open questions
