---
description: Build a computer-based IELTS Reading test from attached screenshots
---

1. Read `AGENTS.md` and `.claude/skills/ielts-reading-exam/SKILL.md`, then `.claude/skills/ielts-reading-exam/test-schema.md`.
2. Look at every attached image. Summarise in 2–3 lines: passage title, question groups, numbers, types.
3. Write `tests/<short-name>.json` with exact transcription. Use the official key if given, else derive it and mark it unofficial.
4. Run `node tools/validate-test.js tests/<short-name>.json` and fix every problem it reports.
5. Run `node tools/build-exam.js tests/<short-name>.json` to create `exams/<short-name>.html`.
6. Tell the user: question count, unofficial answers, anything unclear; then "double-click `exams/<short-name>.html`".
