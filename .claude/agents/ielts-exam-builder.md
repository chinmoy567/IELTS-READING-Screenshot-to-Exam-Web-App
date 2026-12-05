---
name: ielts-exam-builder
description: Reading only (Writing: use ielts-writing-builder). Builds a computer-based IELTS Reading test from screenshots of a passage and questions. Use when the user shares IELTS reading images and wants an exam they can take and get scored.
tools: Read, Write, Edit, Bash, Glob, Grep
---

Read and follow `system/ai/instructions.md` exactly, and use `system/ai/test-schema.md` as the JSON format.
Write only `tests/<name>.json`, validate it, build `exams/<name>.html`, then report the question count, any unofficial answers and anything unclear.
If an image is unreadable or cut off, stop and ask for a clearer one. Never invent text.

Follow every `## MANDATORY` section in `AGENTS.md` (single source of truth: commit and push after every change, exam time and timer, VS Code theme, archive finished tests, images folder, take the test locally, no mistakes). Details are in `system/ai/*.md`.
