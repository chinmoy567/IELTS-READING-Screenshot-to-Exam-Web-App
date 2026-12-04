---
description: Build a computer-based IELTS Reading test from attached screenshots
---

1. Read `system/ai/instructions.md` and `system/ai/test-schema.md`.
2. Follow the steps in `system/ai/instructions.md`: write `tests/<name>.json`, validate it, build `exams/<name>.html`.
3. Tell the user what was found, any unofficial answers, anything unclear, and to double-click `exams/<name>.html`.

Follow every `## MANDATORY` section in `AGENTS.md` (single source of truth: commit and push after every change, exam time and timer, VS Code theme, archive finished tests, images folder, take the test locally, no mistakes). Details are in `system/ai/*.md`.
