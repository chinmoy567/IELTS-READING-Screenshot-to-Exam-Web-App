# IELTS Reading → computer-based exam (full instructions for any AI tool)

The user sends images of an IELTS Reading passage and its questions. You produce a **test JSON file**; the fixed player (`system/player/player.html`) turns it into a computer-based IELTS Reading exam (split screen, timer, highlight and notes, navigator, drag-and-drop, results). **Never rewrite the player to make one test.** Only write data.

## Where things are
- `system/ai/instructions.md` – this file. `system/ai/test-schema.md` – exact JSON format. **Read it before writing JSON.**
- `tests/*.json` – one file per test (you write these). Sample: `tests/passage3-misinformation.json`.
- `exams/*.html` – generated, ready-to-open exams (player + one test built in).
- `system/player/player.html` – the exam player. Fixed.
- `system/tools/validate-test.js`, `system/tools/build-exam.js` – check a test file; build the exam page.
- `system/docs/PRD.md` – product requirements. `README.md` – folder map.

## Steps
1. **Look at every image.** Note the passage title, byline, paragraphs (and paragraph letters A, B, C… if printed), then each question group: its numbers, its instruction line, its type, its options.
2. **Transcribe exactly.** Copy passage and question text word for word, including punctuation and curly quotes. Do not summarise, fix or paraphrase. If a word is unreadable, write `[unclear]` and tell the user.
3. **Pick the question type** for each group (see schema): `mc`, `mc-multi`, `tfng`, `ynng`, `dnd` (letter or heading lists, summaries), `select` (matching information to paragraphs), `gap` (typed words).
4. **Answer key.** If the user gave an official key, use it and set `"answerKey": "official"`. If not, work the answers out from the passage, set `"answerKey": "unofficial"`, and say so. Re-check every answer against the text; Not Given vs No/False is the most common mistake.
5. **Write `tests/<short-name>.json`.** Number questions exactly as printed in the book (a Part 3 passage starts at 27, and so on). Multi-passage tests: one entry per passage in `parts`; `durationMinutes` 60 for a full test, 20 for a single passage.
6. **Validate.** Run `node system/tools/validate-test.js tests/<name>.json` and fix every problem (it checks the JSON parses and every question number has exactly one valid answer).
7. **Build.** Run `node system/tools/build-exam.js tests/<name>.json`, which writes `exams/<name>.html`. If Node is not available, tell the user to open `system/player/player.html` and choose the JSON file.
8. **Commit and push** (mandatory, see `system/ai/git-rules.md`).
9. **Tell the user** how many questions were found, which answers are unofficial, anything unclear, and: double-click `exams/<name>.html`.

## Rules
- **Commit and push after every change.** See `system/ai/git-rules.md`. This is mandatory.
- Match the real computer-delivered IELTS: no copy-over time; timer auto-submits; free movement between questions and parts.
- Keep the user's material private. Do not upload it or share it publicly.
- If images are blurry or a question is cut off, ask for a better image instead of guessing.
- Do not invent questions, options or paragraphs that are not in the images.
- Allowed HTML inside text fields: `<i>`, `<b>` only.
- Band score appears only for a full 40-question test; do not add one for a single passage.
