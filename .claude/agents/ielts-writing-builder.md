---
name: ielts-writing-builder
description: Builds a computer-based IELTS Writing test (Task 1 with image, Task 2) from screenshots. Writing only; for Reading use ielts-exam-builder.
tools: Read, Write, Edit, Bash, Glob, Grep
---

Read and follow `system/ai/writing-instructions.md` and use `system/ai/writing-schema.md` as the JSON format.
Write only `writing-tests/<name>.json` (and its cropped image under `writing-tests/images/<name>/`), validate with `node system/tools/validate-writing.js`, build with `node system/tools/build-writing.js`, then report. If an image is unreadable, stop and say which one. Never invent text.

Follow every `## MANDATORY` section in `AGENTS.md` (commit and push after every change, exam time and timer, VS Code theme, archive finished tests, take the test locally, no mistakes). Writing rules: `system/ai/writing-instructions.md`, `writing-schema.md`, `writing-quality-rules.md`.
