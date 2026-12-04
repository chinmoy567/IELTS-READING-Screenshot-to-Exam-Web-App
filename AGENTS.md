# Project instructions (any AI coding tool)

This project turns screenshots of IELTS Reading material into a computer-based IELTS Reading exam.

**When the user sends IELTS images or asks for a reading test:** follow `.claude/skills/ielts-reading-exam/SKILL.md`.
JSON format: `.claude/skills/ielts-reading-exam/test-schema.md`. Product requirements: `PRD.md`.

Short version:
1. Transcribe the images exactly into `tests/<name>.json` (do not edit `player.html`).
2. Use the official answer key if given; otherwise derive it and set `"answerKey": "unofficial"`.
3. Run `node tools/validate-test.js tests/<name>.json`.
4. Tell the user: open `player.html` and choose the JSON file.

Never invent text. Ask for a clearer image if anything is unreadable. Keep the material private.
