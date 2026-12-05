# ARCHIVE RULES (mandatory, every AI tool)

When a test is finished, move it out of the way into `archive/`.

1. **A test is finished** when the exam has been taken and scored (by the user, or by the AI when there was no answer key), or the user says they are done with it.
2. **Archive it automatically.** Without asking, `git mv` both `tests/<name>.json` and `exams/<name>.html` into `archive/`, then commit and push (see `system/ai/git-rules.md`).
3. **Never delete** a test. Archive only. Never touch `system/`.
4. **Retake:** if the user asks to retake an archived test, `git mv` both files back to `tests/` and `exams/`, or rebuild the HTML from the JSON with `system/tools/build-exam.js`.
5. **Tell the user** what was archived, in one line.
6. **Images too:** also move the test's screenshots from `images/` into `archive/images/<name>/` (plain `mv`, they are git-ignored). Leave `images/README.md` in place.
7. **New test = clean folders.** Before building a NEW test, `git mv` every older test and exam still in `tests/` and `exams/` into `archive/`, so only the newest test stays there. Do this even if the old test was never scored. Never delete.
8. **Writing tests:** a finished screenshot Writing test is archived the same way: `git mv` `writing-tests/<name>.json`, `writing-exams/<name>.html` and its `writing-tests/images/<name>/` folder (committed images) into `archive/writing/`. Book Writing tests in `IELTS Tests/` stay where they are.
