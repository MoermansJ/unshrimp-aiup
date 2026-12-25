---
name: aiup-feature
description: Develop a feature through the lightweight AIUP routine of requirements, use cases, test scenarios and implementation. Use when asked to develop a feature.
---
0. Create the folder docs/<feature>/ with a short kebab-case name. Every feature has exactly three documents in it.
1. Copy templates/requirements.md to docs/<feature>/requirements.md. Fill the placeholders from the feature description, keep every heading as it is, set status: draft. Stop for review.
2. Once approved, copy templates/use-cases.md and fill it. Each use case covers requirements by FR ID and holds its business rules (BR-001). Status draft. Stop for review.
3. Once approved, copy templates/test-scenarios.md and fill it in plain language with concrete example data. Each scenario names the use case it covers and the business rule it proves. Every flow and every rule gets at least one scenario. Status draft. Stop for review.
4. Once approved, implement one layer at a time, outside-in: contract/interface first (e.g. the OpenAPI spec, a schema, or a type definition), then business logic (service), then persistence (repository), then presentation (controller/UI) — adapt the order and names to the stack, but never collapse layers into one change. After each layer, generate its technology-specific tests, run them, and stop to show the reviewer that one bite-sized, working slice before moving to the next layer. Do not start the next layer until the current one is reviewed.
5. When all layers are implemented, the scenarios pass, and the reviewer is satisfied, set all three documents to finished.

## Record the stages

Every document and every layer is a stage. The script `node .claude/scripts/stages/stage.mjs` records it. Run each command on its own.

1. Before you change anything: `start --feature <feature> --name <name>`, with `--from <document>` for each document it is based on.
   - A document: add `--document <requirements|use-cases|test-scenarios>`.
   - A layer or other work: add `--repository <name>`. Add `--ad-hoc` if it is not one of the documents or planned layers.
2. Do the work.
3. `check` runs the checks of the stage. Fix what fails and run it again.
4. End the turn with `turn --title "<what you did>" --request "<what the reviewer has to do now>"`. Leave out `--request` if you need nothing.
5. If the reviewer asks for a change, stay in the same stage and go back to step 2.
6. After the approval:
   - A document: once its status is `approved`, run `check` again and commit the document.
   - A layer: run `review`. Commit only if the reviewer said so; otherwise wait until they did.
7. `finish --title "<what you did>"`. If it refuses, it says what is missing. Then commit the record on its own, and start the next stage only if the reviewer allowed it.

When all layers are finished, set the three documents to finished in a last stage: `start --name "Close the feature"` with all three as `--document`.

Park doubts under Open questions as `- [ ]` checkboxes instead of guessing. Mark answered ones `- [x]` with the answer.
Never set approved yourself. The hook line decides which step you are in.
