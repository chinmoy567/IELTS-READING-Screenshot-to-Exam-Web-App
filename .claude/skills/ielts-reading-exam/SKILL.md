---
name: ielts-reading-exam
description: Turn screenshots or photos of IELTS Reading passages and questions into a computer-based IELTS Reading test the user can take in a browser and get scored. Use when the user sends IELTS reading images (or says "make me a reading test") and wants an exam page.
---

# IELTS Reading → computer-based exam

The user sends images of an IELTS Reading passage and its questions. You produce a **test JSON file**; the fixed player (`player.html`) turns it into a computer-based IELTS Reading exam (split screen, timer, highlight and notes, navigator, drag-and-drop, results). **Never rewrite the player to make one test.** Only write data.

## Files in this project
- `player.html` – the exam player. Works with no embedded data: the user opens it and chooses a `.json` file.
- `tests/*.json` – one file per test. Sample: `tests/passage3-misinformation.json`.
- `.claude/skills/ielts-reading-exam/test-schema.md` – exact JSON format. **Read it before writing JSON.**
- `PRD.md` – product requirements.

## Steps
1. **Look at every image.** Note the passage title, byline, paragraphs (and paragraph letters A, B, C… if printed), then each question group: its numbers, its instruction line, its type, its options.
2. **Transcribe exactly.** Copy passage and question text word for word, including punctuation and curly quotes. Do not summarise, fix or paraphrase. If a word is unreadable, write `[unclear]` and tell the user.
3. **Pick the question type** for each group (see schema): `mc`, `mc-multi`, `tfng`, `ynng`, `dnd` (letter or heading lists, summaries), `select` (matching information to paragraphs), `gap` (typed words).
4. **Answer key.** If the user gave an official key, use it and set `"answerKey": "official"`. If not, work the answers out from the passage, set `"answerKey": "unofficial"`, and say so. Re-check every answer against the text; Not Given vs No/False is the most common mistake.
5. **Write `tests/<short-name>.json`.** Number questions exactly as printed in the book (a Part 3 passage starts at 27, and so on). Multi-passage tests: one entry per passage in `parts`; `durationMinutes` 60 for a full test, 20 for a single passage.
6. **Validate.** Run `node tools/validate-test.js tests/<name>.json` if the tool exists (it checks every question number has exactly one answer and the JSON parses). Otherwise check by hand: no duplicate or missing numbers, every dnd answer letter exists in its list, every `{n}` placeholder has an answer.
7. **Optionally embed** the test so it opens with no file picker: copy `player.html` to `index.html` and put the JSON inside `<script id="test-data" type="application/json">…</script>`, escaping `<` as `<`. Escape nothing else.
8. **Tell the user** how many questions were found, which answers are unofficial, anything unclear, and how to open it: double-click `player.html` → choose the JSON file.

## Rules
- Match the real computer-delivered IELTS: no copy-over time; timer auto-submits; free movement between questions and parts.
- Keep the user's material private. Do not upload it or share it publicly.
- If images are blurry or a question is cut off, ask for a better image instead of guessing.
- Do not invent questions, options or paragraphs that are not in the images.
- Allowed HTML inside text fields: `<i>`, `<b>` only.
- Band score appears only for a full 40-question test; do not add one for a single passage.
