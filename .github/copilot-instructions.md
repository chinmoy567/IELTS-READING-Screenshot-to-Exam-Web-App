This repository builds computer-based IELTS Reading exams from screenshots.
When the user shares IELTS reading images or asks for a reading test, read and follow `AGENTS.md`, then `.claude/skills/ielts-reading-exam/SKILL.md` and `.claude/skills/ielts-reading-exam/test-schema.md`.
Write only a test file in `tests/`; do not modify `player/player.html`. Validate with `node tools/validate-test.js tests/<name>.json`, then build with `node tools/build-exam.js tests/<name>.json`.
