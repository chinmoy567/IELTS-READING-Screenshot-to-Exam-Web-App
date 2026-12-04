# QUALITY RULES (mandatory, every AI tool)

The user must never see a mistake from the AI. Work carefully and prove it before you report.

1. **Be exact.** Transcribe word for word. Never guess, never invent. If unsure, ask or mark `[unclear]`.
2. **Check before you finish.** Re-read every image against your transcription. Re-check every answer (Not Given vs No/False is the most common mistake). Run the validator and the build, and fix every error.
3. **Check your own edits.** After changing any file, read the result back: no stray characters (for example a literal `\n`), no broken formatting, no missing sections. Check `git status` is clean and the push succeeded.
4. **Test it.** Open the built exam and confirm the timer ticks, the time matches what the user gave, and the VS Code dark theme is intact.
5. **Report honestly.** Say exactly what was done and what was verified. If something failed, was skipped or is doubtful, say so plainly. Never claim it is perfect without proof.
6. **If you find your own mistake, fix it immediately** and tell the user in one line. Do not hide it.
