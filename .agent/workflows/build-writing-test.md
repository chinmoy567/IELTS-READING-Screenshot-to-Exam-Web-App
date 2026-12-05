---
description: Build a computer-based IELTS Writing test from attached screenshots
---

1. Read `system/ai/writing-instructions.md`, `system/ai/writing-schema.md` and `system/ai/writing-quality-rules.md`.
2. Write `writing-tests/<name>.json` (crop the Task 1 figure with `system/tools/crop-image.js`), run `node system/tools/validate-writing.js`, then `node system/tools/build-writing.js`.
3. Take the exam locally, then tell the user what was found and anything unclear.

Follow every `## MANDATORY` section in `AGENTS.md`.
