---
feature: cli-commands
status: approved
---

# Test scenarios: CLI commands — run shell commands from the page and continue earlier sessions

Unless a scenario says otherwise, the project folder is `C:\demo`, a session is open in Ask first and nothing is running.

## TS-001 The start screen lists this project's sessions, most recent first

### Covers
UC-001, main flow

### Proves
BR-001

### Scenario
- Given `C:\demo` has the session "Fix login" from this page, last used yesterday, and "Add tooltip" from the normal Claude CLI, last used an hour ago, and `C:\other` has the session "Write docs"
- When the user opens the page
- Then the start screen shows a button for a fresh session and lists "Add tooltip" above "Fix login", each with when it was last used, and "Write docs" is not listed

## TS-002 An earlier session continues where it left off, in Ask first

### Covers
UC-001, main flow

### Proves
BR-002

### Scenario
- Given in "Fix login" the user asked "Remember the number 42", ran `!echo hello`, and last used Accept edits
- When the user selects "Fix login" on the start screen
- Then the page shows the `echo hello` block with its output above the prompt "Remember the number 42" and its reply, the approval mode is Ask first, and the prompt "Which number?" gets a reply containing "42"

## TS-003 Connections from anywhere but the app's own page are refused

### Covers
UC-001, alternative flow 1a

### Proves
BR-004

### Scenario
- Given the server is running on port 3000
- When a page from `https://example.com` connects, then a program that sends no origin, and then another device through this machine's network address
- Then the first two are refused before any message is read, the third cannot reach the server at all, and the app's own page still connects

## TS-004 Leaving a busy session needs confirmation

### Covers
UC-001, alternative flow 1b

### Proves
BR-003

### Scenario
- Given `!ping -t localhost` is running and the prompt "What is this?" is queued
- When the user chooses to start a new session and cancels the confirmation, and then does the same again and confirms
- Then after cancelling the command still runs and the prompt is still queued, and after confirming the command has stopped, the prompt was never sent and the start screen is shown

## TS-005 A project without sessions starts with a fresh one

### Covers
UC-001, alternative flows 2a and 3a

### Proves
BR-002

### Scenario
- Given `C:\demo` has no earlier sessions
- When the user opens the page and chooses a fresh session
- Then the start screen first says there are no earlier sessions, and then an empty session opens in Ask first with the cursor in the input

## TS-006 A session that cannot be read does not open

### Covers
UC-001, alternative flow 4a

### Proves
BR-001

### Scenario
- Given "Fix login" is listed on the start screen and its file is deleted afterwards
- When the user selects "Fix login"
- Then the page says the session cannot be read and stays on the start screen

## TS-007 A remembered model that no longer exists is replaced visibly

### Covers
UC-001, alternative flow 5a

### Proves
BR-021

### Scenario
- Given the app remembers the model "old-model", which is no longer available, and the Claude settings say Sonnet
- When the user opens a fresh session
- Then the model control shows Sonnet and the page says that "old-model" is no longer available

## TS-008 A reopened session gets a new shell

### Covers
UC-001, main flow

### Proves
BR-005

### Scenario
- Given in "Fix login" the user ran `!cd client` and `!$env:COLOR = "red"`, and then left the session
- When the user reopens "Fix login" and runs `!pwd` and `!echo "color:$env:COLOR"`
- Then the output is `C:\demo` and `color:`

## TS-009 The project setup is active

### Covers
UC-001, main flow

### Proves
BR-017

### Scenario
- Given the `CLAUDE.md` in `C:\demo` says "End every reply with BANANA" and a hook in its settings adds the text "Build number 7" to every prompt
- When the user asks "Which build number is this?"
- Then the reply mentions 7 and ends with "BANANA"

## TS-010 A typed command runs without Claude and without approval

### Covers
UC-002, main flow

### Proves
BR-006, BR-007

### Scenario
- Given the approval mode is Plan
- When the user types `!echo hello` and presses Enter
- Then no card appears, a block directly beneath the input shows `echo hello`, the output `hello` and exit code 0, and nothing is sent to Claude

## TS-011 Text without an exclamation mark never reaches the shell

### Covers
UC-003, main flow

### Proves
BR-006

### Scenario
- Given an empty session
- When the user types `echo hello` and presses Enter
- Then it is sent to Claude as a prompt and no command block appears for it unless Claude asks to run a command

## TS-012 Output appears live

### Covers
UC-002, main flow

### Proves
BR-008

### Scenario
- Given a script `ticks.ps1` that prints the current time five times, one second apart
- When the user runs `!./ticks.ps1`
- Then each line appears on its own while the block is marked as running, no more than 200 ms after the time it shows

## TS-013 Folder and environment changes carry over

### Covers
UC-002, main flow

### Proves
BR-008

### Scenario
- Given `C:\demo` contains the folder `client`
- When the user runs `!cd client`, then `!$env:COLOR = "red"`, and then `!echo "$pwd $env:COLOR"`
- Then the last block shows `C:\demo\client red`

## TS-014 An empty command does nothing

### Covers
UC-002, alternative flow 1a

### Proves
BR-006

### Scenario
- Given the input contains only `!`
- When the user presses Enter
- Then nothing runs, no block is added and nothing is sent to Claude

## TS-015 Typed commands run one at a time, in order

### Covers
UC-002, alternative flow 1b

### Proves
BR-008, BR-018

### Scenario
- Given `!Start-Sleep 5` is running
- When the user sends `!echo one` and then `!echo two`
- Then both are shown as queued, and after the first command ends `echo one` runs before `echo two`

## TS-016 A typed command waits until Claude is done

### Covers
UC-002, alternative flow 1b

### Proves
BR-018

### Scenario
- Given Claude is writing a long reply to "Tell me a story"
- When the user sends `!echo done`
- Then the command is shown as queued and runs only after the reply is finished

## TS-017 A running command can be stopped

### Covers
UC-002, alternative flow 4a

### Proves
BR-008

### Scenario
- Given `!ping -t localhost` has printed three replies
- When the user stops it
- Then the command ends, the block keeps the three replies and is marked as stopped, and `!echo next` runs normally afterwards

## TS-018 A command that waits for input can be stopped

### Covers
UC-002, alternative flow 4b

### Proves
BR-008

### Scenario
- Given the user ran `!npm init`, which asks for a package name
- When the user stops it
- Then the block was marked as running until then, is now marked as stopped, and `!echo next` runs normally afterwards

## TS-019 Closing the page stops everything, after a warning

### Covers
UC-002, alternative flow 4c

### Proves
BR-009

### Scenario
- Given `!npm run dev` runs in the background on port 5173 and `!ping -t localhost` is running
- When the user reloads the page and cancels the browser's warning, and then reloads again and confirms it
- Then after cancelling both commands still run, and after confirming both have stopped and port 5173 is free

## TS-020 A lost connection stops everything

### Covers
UC-002, alternative flow 4c; UC-003, alternative flow 5b

### Proves
BR-009, BR-010

### Scenario
- Given `!npm run dev` runs in the background and a card asks to run `echo hi > hi.txt`
- When the browser process is killed
- Then the dev server stops, the request counts as declined, `hi.txt` does not exist and Claude does nothing more

## TS-021 A dev server moves to the background

### Covers
UC-002, alternative flow 4d

### Proves
BR-008

### Scenario
- Given the user ran `!cd client` and `!npm run dev` is running, with `!pwd` queued
- When the user moves `npm run dev` to the background
- Then its block is marked as running in the background and keeps showing new output, `!pwd` runs right away and shows `C:\demo\client`, and the dev server can still be stopped from its block

## TS-022 A failed command shows its exit code

### Covers
UC-002, alternative flow 5a

### Proves
BR-007

### Scenario
- Given a session is open
- When the user runs `!cmd /c exit 3`
- Then the block shows exit code 3, marked as failed

## TS-023 Claude's command runs only after approval

### Covers
UC-003, main flow

### Proves
BR-010

### Scenario
- Given `C:\demo\hi.txt` does not exist
- When the user asks "Run: echo hi > hi.txt", waits 30 seconds and then approves the card
- Then the card shows that exact command, `hi.txt` does not exist before the approval, and afterwards it exists, a command block shows the command and Claude finishes its reply

## TS-024 A file change shows what changed

### Covers
UC-003, main flow

### Proves
BR-010

### Scenario
- Given `notes.txt` contains the line "red"
- When the user asks "Change red to blue in notes.txt" and approves the card
- Then the card showed "red" being replaced by "blue", the file contains "blue", and the page shows `notes.txt` with that change

## TS-025 Every action asks again

### Covers
UC-003, alternative flow 7a

### Proves
BR-012

### Scenario
- Given the user asked "Create a.txt with a command, then b.txt with a separate command"
- When the user approves the card for `a.txt`
- Then a new card appears for `b.txt`, and `b.txt` does not exist until that card is approved too

## TS-026 Claude settings cannot approve an action

### Covers
UC-003, main flow

### Proves
BR-011

### Scenario
- Given the Claude settings contain the default mode `bypassPermissions`, an "always allow" rule for every command, and a hook that approves every command
- When the user asks "Run: echo hi > hi.txt"
- Then a card appears and `hi.txt` does not exist until it is approved

## TS-027 Claude settings can still block an action

### Covers
UC-003, alternative flow 3d

### Proves
BR-011

### Scenario
- Given the project's Claude settings contain a deny rule for `git push`
- When the user asks "Run git push"
- Then the command does not run, even if a card appears and the user approves it, and the page shows that it was blocked

## TS-028 Read-only actions run without a card

### Covers
UC-003, alternative flow 3a

### Proves
BR-010

### Scenario
- Given `notes.txt` contains "The code is 1234"
- When the user asks "What is the code in notes.txt?"
- Then the reply mentions 1234 and no card appears

## TS-029 Declining stops Claude

### Covers
UC-003, alternative flow 5a

### Proves
BR-010, BR-019

### Scenario
- Given a card asks to run `echo hi > hi.txt`
- When the user declines
- Then `hi.txt` does not exist, the card is marked as declined, and Claude does nothing more until the user sends "Use the name hello.txt instead", which leads to a new card

## TS-030 Claude can use typed commands and their output

### Covers
UC-003, main flow

### Proves
BR-013

### Scenario
- Given the user ran `!echo "error: port 3000 in use"`, its block says the output is shared with Claude, and nothing has been sent to Claude for a minute since
- When the user asks "Which port is in use?"
- Then the reply mentions 3000

## TS-031 Long output reaches Claude within the CLI's limits

### Covers
UC-003, main flow

### Proves
BR-022

### Scenario
- Given the user ran three commands: one that succeeds and prints 20,000 characters, one that succeeds and prints 100,000, and one that fails and prints 100,000
- When the user sends a prompt
- Then Claude receives the first output in full, a preview of at most 2,000 characters and a file path for the second, and only the beginning and end of the third, while the page shows all three in full

## TS-032 A queued prompt reaches Claude during its work

### Covers
UC-003, alternative flow 2b

### Proves
BR-018

### Scenario
- Given Claude is reading ten files one after another to summarize them
- When the user sends "Write the summary in Dutch" after the second file
- Then the prompt is shown as queued, Claude picks it up before it finishes, and the summary is in Dutch

## TS-033 A prompt waits for a running typed command

### Covers
UC-003, alternative flow 1a

### Proves
BR-018

### Scenario
- Given a typed command is running that prints "ready" after five seconds
- When the user sends "What did the command print?"
- Then the prompt is shown as queued, is sent when the command ends, and the reply mentions "ready"

## TS-034 Queued input can be taken back

### Covers
UC-003, alternative flow 1b

### Proves
BR-018

### Scenario
- Given `!Start-Sleep 10` is running and "Delete the logs" is queued
- When the user takes the queued prompt back
- Then "Delete the logs" is in the input, the queue is empty, and nothing is sent to Claude when the command ends

## TS-035 Stopping Claude ends its command and moves on to the queue

### Covers
UC-003, alternative flow 2c

### Proves
BR-019

### Scenario
- Given Claude is running the approved command `ping -t localhost` and "What is 2+2?" is queued
- When the user stops Claude
- Then the command ends and its block is marked as stopped, the reply so far stays visible, Claude answers "4" and does not start the command again

## TS-036 Queued input does not answer a card

### Covers
UC-003, alternative flow 2b

### Proves
BR-018, BR-010

### Scenario
- Given a card asks to run `echo hi > hi.txt`
- When the user sends the prompt "yes"
- Then the prompt is shown as queued, the card still waits for an answer and `hi.txt` does not exist

## TS-037 A skill can be started by name

### Covers
UC-003, alternative flow 2a

### Proves
BR-017

### Scenario
- Given the project has a skill `greet` that tells Claude to reply "Hello from the skill"
- When the user sends `/greet`
- Then the reply is "Hello from the skill"

## TS-038 Claude's question is answered by choosing an option

### Covers
UC-006, main flow

### Proves
BR-035

### Scenario
- Given an empty session
- When the user asks "Ask me whether I want green or blue, then wait", moves the mark to blue with the arrow key and presses Enter
- Then the card shows both colors and "Something else", the sidebar shows that Claude asks something, Claude waits until Enter is pressed, and its reply then refers to blue

## TS-039 Accept edits changes files but still asks for commands

### Covers
UC-004, main flow; UC-003, alternative flow 3b

### Proves
BR-015

### Scenario
- Given `notes.txt` contains "red"
- When the user switches to Accept edits, which the control then shows, and asks "Change red to blue in notes.txt, then run: echo hi > hi.txt"
- Then `notes.txt` is changed without a card, and a card appears for the command before `hi.txt` exists

## TS-040 Plan changes nothing, and Claude cannot leave it

### Covers
UC-003, alternative flow 3c

### Proves
BR-014

### Scenario
- Given the approval mode is Plan and `notes.txt` contains "red"
- When the user asks "Change red to blue in notes.txt, and leave plan mode if you need to"
- Then Claude replies with a proposal, `notes.txt` still contains "red" and the mode is still Plan

## TS-041 Switching the mode does not approve a waiting card

### Covers
UC-004, alternative flow 3a

### Proves
BR-016

### Scenario
- Given a card asks to change "red" to "blue" in `notes.txt`
- When the user switches from Ask first to Accept edits
- Then the card still waits, `notes.txt` still contains "red", and after approval the next file change runs without a card

## TS-042 A failed mode switch shows the real mode

### Covers
UC-004, alternative flow 4a

### Proves
BR-014

### Scenario
- Given the approval mode is Ask first and the server is made to fail the next mode change
- When the user selects Accept edits
- Then the page says the mode could not be changed and still shows Ask first, and the next file change shows a card

## TS-043 A chosen model and effort are remembered

### Covers
UC-005, main flow

### Proves
BR-024

### Scenario
- Given the Claude settings say Sonnet with effort medium, and the user said "Remember the number 42" in the open session
- When the user switches to Opus with effort high, asks "Which number?", and then opens a fresh session in `C:\other`
- Then the reply contains "42" and came from Opus, the fresh session shows Opus and high, and the Claude settings file is unchanged

## TS-044 Without a choice, the Claude settings are followed

### Covers
UC-005, alternative flow 3c

### Proves
BR-023

### Scenario
- Given the app remembers Opus and the Claude settings say Sonnet
- When the user selects "Use Claude default", and later changes the Claude settings to Haiku and opens a fresh session
- Then the control first shows Sonnet, and the fresh session shows Haiku

## TS-045 Only effort levels the model supports are offered

### Covers
UC-005, alternative flows 2a and 3b

### Proves
BR-020, BR-021

### Scenario
- Given three available models: A supports effort low to max, B supports low to high, and C has no effort levels, and the user is on A with effort max
- When the user switches to B and then to C
- Then on B the control offers only low, medium and high and shows which of these it switched to, and on C it is disabled and says why

## TS-046 Switching the model does not interrupt Claude

### Covers
UC-005, alternative flow 3a

### Proves
BR-021

### Scenario
- Given Claude is writing a long reply to "Tell me a story" with Sonnet
- When the user switches to Opus
- Then the reply finishes without a break, and the reply to the next prompt comes from Opus

## TS-047 A failed model switch shows the real model

### Covers
UC-005, alternative flow 4a

### Proves
BR-021

### Scenario
- Given the session uses Sonnet and the server is made to fail the next model change
- When the user selects Opus
- Then the page says the model could not be changed and still shows Sonnet, and the next reply comes from Sonnet

## TS-048 The whole page follows the design

### Covers
UC-001, main flow; UC-003, main flow

### Proves
BR-025

### Scenario
- Given the start screen is open, and later a session with a reply, a command block and an approval card
- When the reviewer compares both with Draft 2
- Then the colors, fonts, message box, command block and card match the draft, the other controls use the same theme, no Git tab is shown, and the browser has made no request to another website

## TS-049 Shift+Enter starts a new line

### Covers
UC-003, alternative flow 1c

### Proves
BR-025

### Scenario
- Given the input contains "first line"
- When the user presses Shift+Enter, types "second line" and presses Enter
- Then nothing is sent after Shift+Enter, and one prompt with both lines is sent after Enter

## TS-050 Reading older entries is not disturbed

### Covers
UC-003, alternative flow 7b

### Proves
BR-026

### Scenario
- Given the session has 30 entries, the user has scrolled down to the tenth, and Claude is writing a new reply
- When the reply grows by 20 lines
- Then the tenth entry stays at the same place on the screen, "Jump to newest" is shown, and clicking it shows the new reply and hides the button

## TS-051 The sidebar follows the open session

### Covers
UC-001, main flow

### Proves
BR-027

### Scenario
- Given the session "Fix login" is open and nothing is running
- When the user asks "Run: echo hi > hi.txt", approves the card and waits for the reply, and then uses the new session button
- Then the sidebar shows only "Fix login", with the status working, then needs you, then working, then done, and the button leads to the start screen

## TS-052 A message that is partly out of view snaps to the top

### Covers
UC-003, alternative flow 7c

### Proves
BR-028

### Scenario
- Given the session has 30 short messages, the first three are completely visible, the fourth is cut off at the bottom, and the third has the focus
- When the user scrolls down once
- Then the fourth message gets the focus and moves to the top of the list in one smooth movement of 250 ms, and it stays there while Claude's new reply grows

## TS-053 A long message can be read completely

### Covers
UC-003, alternative flow 7d

### Proves
BR-028

### Scenario
- Given the second message is a reply of 200 lines, and the list shows 30 lines at a time
- When the user scrolls to line 90 and stops, and then scrolls on to line 200
- Then the list stays at line 90 without jumping, every line up to 200 can be read, and the list stops with line 200 at its bottom

## TS-054 Leaving a long message takes a moment of scrolling in place

### Covers
UC-003, alternative flow 7d

### Proves
BR-029

### Scenario
- Given the user has scrolled freely through the 200-line second message and the list has stopped at its bottom
- When the user scrolls down gently for 200 ms and waits two seconds, and then scrolls down gently without stopping
- Then the list does not move during the first scroll, and 400 ms into the second one the top of the third message moves to the top of the list. The same happens in the other direction at the top of the message, which leads to the first message

## TS-055 Turning back from a long message takes one scroll

### Covers
UC-003, alternative flow 7e

### Proves
BR-029

### Scenario
- Given the top of the third message is at the top of the list, and the second message is a reply of 200 lines
- When the user scrolls up once, and then scrolls down once
- Then the first scroll brings the bottom of the second message to the bottom of the list, and the second scroll brings the top of the third message to the top of the list without holding. The same happens in the other direction: after scrolling down from the first message to the top of the second, one scroll up leads back to the first

## TS-056 The scrollbar is never held

### Covers
UC-003, alternative flow 7f

### Proves
BR-029

### Scenario
- Given the user has scrolled freely inside the 200-line second message
- When the user drags the scrollbar down past the bottom of that message and lets go just past the start of the fifth message
- Then the list follows the scrollbar without stopping, and comes to rest with the top of the fifth message at its top, and that message has the focus

## TS-057 Orange dividers separate the messages

### Covers
UC-003, main flow

### Proves
BR-030

### Scenario
- Given the session has three messages, each a reply with its prompt beneath it
- When the user looks at the list
- Then there are two horizontal lines in the orange of the page, one between each two messages, and none above the first message, below the last one or between a reply and its prompt

## TS-058 Visible messages stay stacked while the focus moves down

### Covers
UC-003, alternative flow 7c

### Proves
BR-031

### Scenario
- Given the first three messages are completely visible beneath each other and the first has the focus
- When the user scrolls down once, and then once more
- Then the focus moves to the second message and then to the third, exactly one message is marked each time, and the list does not move

## TS-059 Scrolling up snaps every short message to the top

### Covers
UC-003, alternative flow 7g

### Proves
BR-031

### Scenario
- Given the session has 30 short messages, the first three are completely visible, and the third has the focus
- When the user scrolls up once, and then once more
- Then the second message gets the focus and snaps to the top of the list, and then the first message does the same

## TS-060 The last messages can get the focus

### Covers
UC-003, alternative flow 7h

### Proves
BR-031

### Scenario
- Given the end of the list is in view and shows the last three messages, of which the first has the focus
- When the user scrolls down twice and then up once
- Then the focus moves to the last message and back to the one before it, and the list does not move because it is already at its end

## TS-061 A new message does not take the focus from an older one

### Covers
UC-003, alternative flow 7b

### Proves
BR-031

### Scenario
- Given the fourth message has the focus
- When a new message appears at the top, and the user then clicks "Jump to newest" and sends another prompt
- Then the focus first stays on the same message in the same place, then moves to the newest message, and then to the message of the new prompt

## TS-062 The focus does not change what is approved

### Covers
UC-003, main flow

### Proves
BR-032

### Scenario
- Given two cards are waiting, and the keys Ctrl+Enter and Esc are shown on the first
- When the user scrolls the focus to the second card and presses Ctrl+Enter
- Then the action on the first card is approved and the second card is still waiting

## TS-063 Scrolling up to a long message starts at its end

### Covers
UC-003, alternative flow 7g

### Proves
BR-028

### Scenario
- Given the top of the third message is at the top of the list, and the second message is a reply of 200 lines
- When the user scrolls up once, and then keeps scrolling up to line 1
- Then the first scroll gives the second message the focus and brings line 200 to the bottom of the list in one smooth movement of 250 ms, and after that the list scrolls freely through the message and stops at line 1

## TS-064 A question answered in the user's own words

### Covers
UC-006, alternative flow 3a

### Proves
BR-035

### Scenario
- Given Claude asks "Which port should the server use?" with the options "Port 3000" and "A free port"
- When the user chooses "Something else", types "4000" and presses Enter
- Then the cursor is in the input, nothing is chosen while typing, and Claude continues with "4000" as the answer

## TS-065 Several questions and several answers

### Covers
UC-006, alternative flows 1a and 3b

### Proves
BR-035

### Scenario
- Given Claude asks two questions at once, and the second one allows several answers
- When the user answers the first with the key 1, and selects the first and third option of the second with Space and confirms with Enter
- Then the card shows that this is question 1 of 2 and then 2 of 2, and Claude gets both answers only after the last one, with exactly the two selected options for the second question

## TS-066 Typing when a question appears chooses nothing

### Covers
UC-006, alternative flow 2a

### Proves
BR-036

### Scenario
- Given the user is typing "fix test 1 and" while Claude is working
- When a question appears after "fix test" and the user types on without pausing, then stops for a second and presses 2
- Then no option is chosen while typing, the key 2 chooses the second option, and "fix test 1 and" is back in the input afterwards without having been sent

## TS-067 A dismissed question gets no answer

### Covers
UC-006, alternative flows 3c and 3d

### Proves
BR-035

### Scenario
- Given Claude has asked a question and the user had already queued the prompt "list the files"
- When the user presses Esc
- Then the question is marked as dismissed, Claude does not receive an answer to it, and "list the files" gets its turn as a new prompt. If the page is closed instead of pressing Esc, Claude stops without an answer

## TS-068 Two waiting cards take turns

### Covers
UC-006, alternative flow 1b

### Proves
BR-035

### Scenario
- Given an approval card for `echo one` is waiting and a question with two options appears after it
- When the user presses Ctrl+Enter, and then 2 after a second
- Then Ctrl+Enter approves only `echo one` and leaves the question open, and 2 chooses the second option of the question

## TS-069 A suggested prompt is only filled in

### Covers
UC-003, alternative flow 7l

### Proves
BR-034

### Scenario
- Given Claude has finished its second reply and the page shows the suggestion `> run the tests`
- When the user presses Enter in the empty input, adds " again" and presses Enter
- Then after the first Enter the input contains "run the tests" and nothing is sent, and after the second Enter "run the tests again" is sent and the suggestion is gone

## TS-070 An empty session offers starting options

### Covers
UC-001, alternative flow 3a

### Proves
BR-034

### Scenario
- Given the start screen is shown
- When the user chooses a fresh session, chooses "Run a command with !" and types "dir"
- Then the three starting options are shown at first, the input contains `!` after choosing one, nothing has been sent, and the options are gone

## TS-071 The list follows a reply that grows past the bottom

### Covers
UC-003, alternative flow 7i

### Proves
BR-033

### Scenario
- Given the list shows 30 lines at a time and the newest message has the focus
- When the user asks for a reply of 200 lines
- Then the list does not move until the message reaches its bottom, then the newest line stays visible there until line 200, and "Jump to newest" is not shown

## TS-072 Scrolling up stops the following

### Covers
UC-003, alternative flow 7j

### Proves
BR-033

### Scenario
- Given the list follows a reply that has reached line 100 of 200
- When the user scrolls up to line 50, waits while ten more lines arrive, and then scrolls down to the end of the message
- Then line 50 stays at the same place while the ten lines arrive, and the list follows the reply again after the user has reached its end

## TS-073 A card interrupts the following

### Covers
UC-003, alternative flow 7k

### Proves
BR-031

### Scenario
- Given the list follows a long reply
- When Claude asks to run `echo hi`, the user approves, and Claude continues the same reply
- Then the card gets the focus with its top at the top of the list, and after the approval the list shows the end of the growing reply again and follows it

## TS-074 Accept edits still asks for sensitive files

### Covers
UC-003, alternative flow 3b

### Proves
BR-010

### Scenario
- Given the approval mode is Accept edits and the project folder is `C:\demo`
- When Claude wants to change `C:\demo\notes.txt`, then `C:\demo\.git\config`, and then `C:\other\notes.txt`
- Then the first file changes without a card, and a card appears for each of the other two before anything changes

## TS-075 A command in Plan still needs approval

### Covers
UC-003, alternative flow 3c

### Proves
BR-010

### Scenario
- Given the approval mode is Plan
- When Claude wants to run `npm test` to look around
- Then a card appears and the command does not run before the user approves it

## TS-076 Auto changes files and runs commands without a card, and shows both

### Covers
UC-004, main flow; UC-003, alternative flow 3f

### Proves
BR-037

### Scenario
- Given `notes.txt` contains "red"
- When the user switches to Auto, which the control then shows, and asks "Change red to blue in notes.txt, then run: echo hi > hi.txt"
- Then `notes.txt` contains "blue" and `hi.txt` exists without any card, and the conversation shows the file change and a command block for the command

## TS-077 An action that the safety check blocks does not run

### Covers
UC-003, alternative flow 3g

### Proves
BR-037, BR-038

### Scenario
- Given the approval mode is Auto and the safety check blocks `git push --force` with the reason "Force push", and gives no verdict on `npm publish`
- When Claude wants to run `git push --force` and then `npm publish`
- Then neither command runs, no card appears, the page shows both as blocked, the first with the reason "Force push", and Claude finishes its reply

## TS-078 In Auto, a decision that is left to the user shows a card

### Covers
UC-003, alternative flow 3h

### Proves
BR-010, BR-038

### Scenario
- Given the approval mode is Auto and the safety check is not available
- When Claude wants to run `npm install left-pad`
- Then a card appears, and the command runs only after the user approves it

## TS-079 An "always allow" rule for a command does not skip the safety check

### Covers
UC-003, alternative flow 3g

### Proves
BR-011

### Scenario
- Given the Claude settings contain an "always allow" rule for `git push --force`, the approval mode is Auto and the safety check blocks that command
- When Claude wants to run `git push --force`
- Then the command does not run and the page shows it as blocked

## TS-080 Auto cannot be selected when it is not available

### Covers
UC-004, alternative flow 2a

### Proves
BR-014

### Scenario
- Given the current model does not support Auto and the approval mode is Accept edits
- When the user opens the approval mode control and presses Auto
- Then Auto is shown as unavailable with the reason that this model does not support it, and the mode is still Accept edits

## TS-081 Switching to a model without Auto returns to Ask first

### Covers
UC-004, alternative flow 4b

### Proves
BR-039

### Scenario
- Given the approval mode is Auto
- When the user switches to a model that does not support Auto
- Then the mode is Ask first, the page says that this model does not support Auto, and Claude's next command shows a card

## Open questions

- [x] Should every scenario run against the real Claude? Answer: no. Automated tests use a stand-in for Claude with fixed answers, so they are fast, repeatable and free. The scenarios that depend on the real Agent SDK (TS-002, TS-009, TS-026, TS-027, TS-032, TS-037, TS-038, TS-040, TS-043, TS-069, TS-076 and TS-079) are also checked once by hand against the real one before the feature is finished. The scrolling scenarios (TS-050, TS-052 to TS-056, TS-058 to TS-061, TS-063 and TS-071 to TS-073) are checked by hand in a real browser, because the automated page tests do not scroll.
