# Project instructions (any AI tool)

This project turns screenshots of IELTS Reading material into a computer-based IELTS Reading exam. See `README.md` for the folder map.

**When the user sends IELTS images or asks for a reading test:** follow `.claude/skills/ielts-reading-exam/SKILL.md`.
JSON format: `.claude/skills/ielts-reading-exam/test-schema.md`. Requirements: `docs/PRD.md`.

Short version:
1. Transcribe the images exactly into `tests/<name>.json`. Never edit `player/player.html` for one test.
2. Use the official answer key if given; otherwise derive it and set `"answerKey": "unofficial"`.
3. Run `node tools/validate-test.js tests/<name>.json` and fix every problem.
4. Run `node tools/build-exam.js tests/<name>.json`, which creates `exams/<name>.html`.
5. Tell the user: double-click `exams/<name>.html`.

Never invent text. Ask for a clearer image if anything is unreadable. Keep the material private.
