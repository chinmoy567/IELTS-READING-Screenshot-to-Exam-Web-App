---
description: Build ALL Reading and Writing tests of one Cambridge IELTS book (usage: /cambridge-reading-writing 19)
argument-hint: <book number, e.g. 19>
---

Build the READING and the WRITING tests for Cambridge IELTS book $ARGUMENTS
(PDF: `books/Cambridge IELTS $ARGUMENTS Academic.pdf`; below, NN = $ARGUMENTS).
Do not build listening or speaking. Do not touch other books, `archive/`,
`system/player/player.html` or `system/player/writing-player.html`. Never commit anything
under `images/` (private screenshots). Do not rewrite git history or rename/move/delete the PDFs.
Work on this one book only. This command authorizes creating and completing outputs only under
this book's `IELTS Tests/Cambridge IELTS NN/Reading/` and `Writing/` folders. The Reading-only
command's prohibition on touching existing `IELTS Tests/` files applies to other books here;
do not overwrite a complete test for this book.

## MANDATORY: create and account for every output
Create the JSON and HTML for every Reading and Writing test discovered in the book; do not
stop after OCR, extraction, validation, or a partial build. Expected outputs for each test N:
- Reading: `Reading/Test N/cambridgeNN-testN-reading.json` and
  `Reading/Test N/cambridgeNN-testN-reading.html`.
- Writing: `Writing/Test N/cambridgeNN-testN-writing.json` and
  `Writing/Test N/cambridgeNN-testN-writing.html`; for Academic Task 1, also
  `Writing/Test N/images/task1.png`. General Training letter Task 1 has no chart image.

Do not treat a folder as complete merely because its JSON and HTML exist. Skip a test only when
all applicable outputs exist and its required verification and local-run steps are documented
as complete. Otherwise inspect the existing files, preserve correct work, and resume or repair
the missing/incomplete steps. After each build, confirm the expected files exist; do not report
a test as built if any required output is missing.

## MANDATORY: finish the WHOLE book, Reading first, then Writing
One command = EVERY Reading test (normally 4) and EVERY Writing test (normally 4) of the book,
each fully built, verified and pushed. Do not stop after one test, do not ask "shall I continue?",
do not hand back a partial result. Only a real blocker (an unreadable page you cannot resolve, a
missing PDF) may pause the work: then say exactly what is blocked and why. Report only after the
last test is done, listing every test.

## Part A: Reading
Run exactly the steps of `.claude/commands/cambridge-reading-only.md` for book NN (OCR once, extract,
JSON, validate, build, verify-test, `ielts-book-verifier` agent, local run 40/40 with timer,
commit and push per test, message `Add Cambridge IELTS NN Reading Test N`). Use its book-specific
notes (for example Book 20 is a re-typed copy).

## Part B: Writing
Run exactly the steps of `system/ai/writing-instructions.md` ("Steps (Cambridge book PDF)") and
`.claude/skills/cambridge-book-writing/SKILL.md`, reusing the OCR folder from Part A
(`node system/tools/book-writing-pages.js "<scratchpad>/bookNN" --write` records each test's Writing pages;
Book 20 and any odd copy: find the pages by hand and patch index.json):
- Output per test N: `IELTS Tests/Cambridge IELTS NN/Writing/Test N/cambridgeNN-testN-writing.json`, `.html` and `images/task1.png`.
- Prompts word for word (curly quotes, italics or bold as printed). LOOK at each Task 1 page image; crop the whole figure with
  `crop-image.js` (stitch multi-page figures); view the crop to check no axis, label or legend is cut.
- `validate-writing.js`, `build-writing.js`, `verify-writing.js` (fix every FAIL/CHANGED/MISSING/EXTRA; explain every WARN).
- Run the `ielts-writing-verifier` agent on each test and re-run until `VERDICT: CLEAN`.
- Take each exam locally (`python -m http.server <free port> --bind 127.0.0.1` in the background, serving only the book's test folders;
  type 60 minutes on the start screen; check timer, image, word count, submit; stop the server by its own PID only).
- Commit and push per test (JSON, HTML and that test's `images/` folder only): `Add Cambridge IELTS NN Writing Test N`.

## Hard rules
Follow every MANDATORY section of `AGENTS.md`. Never invent text; if something is unreadable, mark it and tell me.
Never say "perfect" without the verifier reports.

## Final report (per test, Reading and Writing)
Built yes/no, tool-verified yes/no, verifier verdict, local result (Reading: score and timer; Writing: timer, image, word count),
commit hash, and anything doubtful (every OCR warning you dismissed, and why).
