# IELTS Writing Module: Implementation Plan

## Status
- [x] 1 Docs (writing-schema, writing-instructions, writing-quality-rules)
- [x] 2 Player (writing-player.html)
- [x] 3 Tools (validate, build, crop, book pages, verify; book-ocr --writing)
- [x] 4 Sample test taken locally and archived
- [x] 5 Agents, skills, signposts, doc updates
- [x] 6 Books 21, 20, 19, 18 (16 tests, all verifier CLEAN)
- [x] 7 Combined Reading + Writing command (.claude/commands/cambridge-reading-writing.md; not executed end to end, see report)
- [x] 8 Final regression checks (Reading rebuild byte-identical, player.html untouched) and report


(Step 0 of execution: copy this file to the repo root as `WRITING-MODULE-PLAN.md`. Plan mode only allows writing this file, so the root copy happens first once the plan is approved.)

## Context
The project turns IELTS Reading screenshots or Cambridge book PDFs into standalone, scoreable exam pages. Architecture today:
- One fixed player, `system/player/player.html`.
- One AI-written JSON per test.
- `system/tools/build-exam.js` injects the JSON into the player and writes `exams/<name>.html`.
- Book tests live in `IELTS Tests/Cambridge IELTS NN/Reading/Test N/`.
- Rules live in `AGENTS.md` and `system/ai/*.md`, with signposts in `.claude/`, `.github/` and `.agent/`.

Goal: add IELTS **Writing** (Task 1 with an image, Task 2 text only) as a sibling module that behaves like Reading. Reading must not break. All the AI plumbing (agents, skills, commands, rules, signposts) must know about Writing, and every piece must be tested.

## Findings that shape the design
- The player has no index page. Each built exam is standalone, so Writing gets its own player and the same build pattern.
- Reading scoring, bands, `validate-test.js` and `verify-test.js` are Reading-specific. Writing has no answer key, so these must not be reused. Writing needs its own validator.
- Images are private and git-ignored in `images/`. Book tests have no image folder, so Writing is the first module that ships images inside the repo. Task 1 charts must be committed, as the exam would otherwise show nothing.
- The mandatory rules (timer typed on the exam page, VS Code dark default, commit and push after every change, archive finished tests, local test, no mistakes) apply to Writing too.
- Known stale items to fix along the way:
  - The `IELTS Cambridge IELTS 19` folder name in `cambridge-reading.md` and the skill.
  - `IELTS Tests/Cambridge IELTS 18/` is untracked.
  - Reading has extra themes (light/black/yellow) next to the VS Code default. I'll keep the same behavior in Writing for consistency, and flag it to the user rather than change it.

## Decisions (recommended)
1. **Separate player** `system/player/writing-player.html`, not a mode inside `player.html`. This avoids any chance of breaking Reading.
2. **Shared pieces extracted only by copy**, with no refactor of the reading player. The timer, theme variables and start screen are copied into the writing player. This is safer, and the small duplication is accepted. A shared extraction can come later.
3. **Folder layout, mirroring Reading:**
   - Book tests: `IELTS Tests/Cambridge IELTS NN/Writing/Test N/cambridgeNN-testN-writing.{json,html}`.
   - Images committed beside them: `IELTS Tests/Cambridge IELTS NN/Writing/Test N/images/task1.png`.
   - Manual or screenshot tests: `writing-tests/<name>.json` goes to `writing-exams/<name>.html`. Images are under `writing-tests/images/<name>/`. This is separate from `tests/` and `exams/`, so Reading tooling never sees Writing files.
4. **Embedded images**: `build-exam.js`-style build inlines each image as a base64 data URI into the HTML. The exam stays one double-clickable file, like Reading, and works from `file://`. The source PNGs are also kept in `images/` next to the JSON.
5. **No auto-scoring.** Writing shows the prompt, a text box, a word counter and the timer. The user's essay is saved in `localStorage` while typing and can be downloaded as `.txt` on submit. Optional: the user can paste the essay into chat for band feedback. That is a separate chat action, not part of the page.

## Writing JSON schema (`system/ai/writing-schema.md`)
```
{ "title", "module": "academic"|"general", "durationMinutes": 60,
  "tasks": [
    { "label": "Task 1", "minWords": 150, "suggestedMinutes": 20,
      "prompt": "You should spend about 20 minutes ... (HTML: <i>,<b>,<br> only)",
      "image": "images/task1.png" | null, "imageAlt": "…", "imageDescription": "text version of the chart" },
    { "label": "Task 2", "minWords": 250, "suggestedMinutes": 40, "prompt": "…", "image": null }
  ] }
```
General Training Task 1 is a letter prompt with no image.

## Writing player behavior (`system/player/writing-player.html`)
- Start screen asks "How long should the exam go on?" and the time is typed on the page, defaulting to 60. Same as the Reading rule.
- Timer is deadline-based, with a low-time warning and auto-submit at 00:00, like Reading's `tickStart` and `tick`.
- Layout is split pane: prompt and image on the left, textarea on the right, Task 1 / Task 2 tabs.
- Live word count per task, shown red under `minWords` and green at or above. Word counting rules are fixed and tested.
- Drafts are saved per test in `localStorage` and cleared on submit.
- The submit screen shows both essays, word counts, time used, a "Download .txt" button and a "Copy essay" button.
- The theme is VS Code dark by default (`#1e1e1e` / `#d4d4d4`). The Reading theme menu is copied unchanged.

## Tooling (`system/tools/`)
- `validate-writing.js`: JSON parses, required fields, `minWords` and `suggestedMinutes` are numbers, every referenced image file exists, only allowed HTML tags, Task 1 image rules (Academic needs an image, General doesn't).
- `build-writing.js`: reads the JSON and image files, base64-inlines them, fills the marker in `writing-player.html` (escaping `<` as `<`, as `build-exam.js` does) and writes the exam HTML.
- `verify-writing.js`: compares the JSON prompts against the book OCR text (reusing the fuzzy alignment idea from `verify-test.js`) and lists FAIL/WARN. There are no answers to check.
- Book OCR: reuse `book-ocr.js`, `ocr-image.ps1` and `book-extract.js`. They need a small extension so `index.json` also records `writingStart` and `writingEnd` pages per test. Cropping Task 1 images from page renders uses `pdftoppm` output, with a crop step added to a new `crop-image.js` tool.

## Rules and docs to add or update
- **New:** `system/ai/writing-instructions.md` (pipeline), `writing-schema.md`, `writing-quality-rules.md`.
- **Update `AGENTS.md`:**
  - Add Writing to the mandatory rules: timer, theme, commit and push, archive, local test, no mistakes.
  - Add a note that Writing images ARE committed, as the exception to the `images/` rule.
  - Add the new folder map.
- **Update:** `README.md`, `system/docs/PRD.md` (Writing section), `system/ai/archive-rules.md` (archive `writing-tests/`, `writing-exams/` and their images), `system/ai/git-rules.md` (add the writing paths to the specific-files list), `system/ai/exam-time-rules.md` (Writing timer).
- **Fix stale text:** the folder name in `cambridge-reading.md` and the skill, and the untracked Cambridge 18 folder (ask the user before committing it).

## Agents, skills, commands, signposts
- **New agent** `.claude/agents/ielts-writing-builder.md`: builds a writing test from screenshots. Tools are Read, Write, Edit, Bash, Glob, Grep. It writes only `writing-tests/<name>.json`, validates, builds and reports.
- **New agent** `.claude/agents/ielts-writing-verifier.md`: read-only, runs `verify-writing.js`, checks prompts and image crops against the page images, and ends with `VERDICT: CLEAN` or `VERDICT: ISSUES`.
- **New skills:** `.claude/skills/ielts-writing-exam/SKILL.md` (screenshots to writing test) and `.claude/skills/cambridge-book-writing/SKILL.md` (book PDF to all writing tests).
- **New command** `.claude/commands/cambridge-writing.md` (`/cambridge-writing 19`). It mirrors `cambridge-reading.md`: finish every test in the book, commit and push per test, and archive automatically per the saved memory.
- **Signposts:**
  - `.github/copilot-instructions.md`: add Writing pointers.
  - `.agent/workflows/build-writing-test.md` and `.agent/rules/*`: add Writing, and extend the timer rule file to say it covers Writing.
  - `CLAUDE.md`: no change needed beyond the `AGENTS.md` link.
- Update `ielts-exam-builder.md` and `ielts-reading-exam` to say "Reading only", so the wrong agent isn't picked.

## Implementation order (commit and push after each)
0. Copy the plan to root `WRITING-MODULE-PLAN.md`.
1. Docs and rules: `writing-schema.md`, `writing-instructions.md`, the `AGENTS.md` update.
2. `writing-player.html` plus a hand-made sample JSON and image.
3. `validate-writing.js` and `build-writing.js`.
4. Take the sample test locally (below). Fix issues.
5. Extend `book-ocr.js` for writing pages, add the crop tool and `verify-writing.js`.
6. Agents, skills and the command.
7. Build one real book test (one book, Test 1) end to end with the verifier. Then ask the user whether to run whole books.
8. Fix stale references and sync the signposts.

## Verification
- **Reading regression:** rebuild one existing Reading test (for example Cambridge 19 Test 4) with `build-exam.js` and confirm the output is byte-identical to the committed HTML. Run `validate-test.js` on it. Nothing in `player.html` should have changed (`git diff --stat` shows it untouched).
- **Validator tests:** run `validate-writing.js` on good and deliberately broken JSON (missing image, bad tag, missing field) and confirm it fails correctly.
- **Local exam run (mandatory rule):** serve `writing-exams/` with `python -m http.server <port>`, open the page with the Chrome tools, and check:
  - the start screen takes the minutes;
  - the timer counts down, shows the low-time warning, and auto-submits at 00:00 (test with a 1-minute exam);
  - the image shows, including when opened from `file://`;
  - the word counter is right for edge cases (empty, punctuation, hyphens, line breaks);
  - the draft survives a refresh and is cleared after submit;
  - download and copy work;
  - the theme is VS Code dark by default.
  Stop the server by its own PID only.
- **Book test:** compare the built test against the book PDF page images (prompt wording word for word, image crop complete, with no cut-off axes or labels), and have `ielts-writing-verifier` return `VERDICT: CLEAN`.
- **Plumbing:** run `/cambridge-writing` on one book and confirm it commits per test and archives correctly. Check that `git status` is clean afterward and that no private `images/` screenshots were committed.

## Risks and open points
- Writing images are committed, unlike the private Reading screenshots. Confirm this is fine for any book content.
- Base64 inlining makes HTML files larger. Task 1 charts are small, so this is acceptable.
- Whether to build essay feedback into the page (not planned). It stays a chat action.
