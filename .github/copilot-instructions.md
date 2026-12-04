This repository builds computer-based IELTS Reading exams from screenshots.
When the user shares IELTS reading images or asks for a reading test, read and follow `system/ai/instructions.md` and use `system/ai/test-schema.md` as the JSON format.
Write only a test file in `tests/`; do not modify `system/player/player.html`.

Follow every `## MANDATORY` section in `AGENTS.md` (single source of truth: commit and push after every change, exam time and timer, VS Code theme, archive finished tests, images folder, take the test locally, no mistakes). Details are in `system/ai/*.md`.
