# IELTS Reading → computer-based exam (full instructions for any AI tool)

The user sends images of an IELTS Reading passage and its questions. You produce a **test JSON file**; the fixed player (`system/player/player.html`) turns it into a computer-based IELTS Reading exam (split screen, timer, highlight and notes, navigator, drag-and-drop, results). **Never rewrite the player to make one test.** Only write data.

**First read `system/ai/exam-time-rules.md`: the time, the answer key and the timer are mandatory rules.**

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
4. **Answer key.** The user sends answer screenshots: transcribe them as the official key and set `"answerKey": "official"`. Only if the user sent no key (and says so), work the answers out from the passage, set `"unofficial"`, and say so. Do not ask for a key: then take the test yourself with your answers and report the score. Re-check every answer; Not Given vs No/False is the most common mistake.
5. **Write `tests/<short-name>.json`.** Number questions exactly as printed in the book (a Part 3 passage starts at 27, and so on). One entry per passage in `parts` (Part 1, 2 or 3 alone, or all three). **`durationMinutes` is optional**: only the suggested default for the start screen (the minutes the user gave; else 60 for 3 parts, 20 for one part). The user types the real exam time on the page, so never ask for it in chat.
6. **Validate.** Run `node system/tools/validate-test.js tests/<name>.json` and fix every problem (it checks the JSON parses and every question number has exactly one valid answer).
7. **Build.** Run `node system/tools/build-exam.js tests/<name>.json`, which writes `exams/<name>.html`. If Node is not available, tell the user to open `system/player/player.html` and choose the JSON file.
8. **Commit and push** (mandatory, see `system/ai/git-rules.md`).
9. **Tell the user** how many questions were found, which answers are unofficial, anything unclear, and: double-click `exams/<name>.html`.

## Rules
- **Commit and push after every change.** See `system/ai/git-rules.md`. This is mandatory.
- **The countdown timer at the top must always work** (mm:ss, auto-submit at 00:00). Never remove it.
- Match the real computer-delivered IELTS: no copy-over time; timer auto-submits; free movement between questions and parts.
- Keep the user's material private. Do not upload it or share it publicly.
- If images are blurry or a question is cut off, ask for a better image instead of guessing.
- Do not invent questions, options or paragraphs that are not in the images.
- Allowed HTML inside text fields: `<i>`, `<b>`, and `<br>` (line breaks in notes boxes and multi-line instructions) only.
- Band score appears only for a full 40-question test; do not add one for a single passage.

## Where the images are
- **Read the images from the `images/` folder** (every image file in it). Do not ask the user to paste them again. If the folder has no images, ask the user to put them there.
- The images are private and git-ignored: never commit, push or upload them.
- When the test is archived (see `system/ai/archive-rules.md`), move the images to `archive/images/<name>/` so `images/` is empty for the next test.

- **No mistakes.** Follow `system/ai/quality-rules.md`: check everything before you report.
