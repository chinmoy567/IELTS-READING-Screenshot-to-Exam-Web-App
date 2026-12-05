This repository builds computer-based IELTS Reading exams from screenshots.
When the user shares IELTS reading images or asks for a reading test, read and follow `system/ai/instructions.md` and use `system/ai/test-schema.md` as the JSON format.
Write only a test file in `tests/`; do not modify `system/player/player.html`.

Follow every `## MANDATORY` section in `AGENTS.md` (single source of truth: commit and push after every change, exam time and timer, VS Code theme, archive finished tests, images folder, take the test locally, no mistakes). Details are in `system/ai/*.md`.

Writing (Task 1 + Task 2): when the user asks for an IELTS writing test, read and follow `system/ai/writing-instructions.md` and `system/ai/writing-schema.md`. Write only `writing-tests/<name>.json`; do not modify `system/player/writing-player.html` or `system/player/player.html`.
