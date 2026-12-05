# WRITING QUALITY RULES (mandatory, every AI tool)

All of `system/ai/quality-rules.md` applies. In addition, for Writing:

1. **Prompts word for word.** Compare the JSON with the book text (`verify-writing.js`) and with the page image. Never paraphrase, never fill in a missing line from memory.
2. **The image is complete.** Task 1 crop shows the whole figure: title, axes, axis labels, units, legend, source line, every map/process label. Check it by looking at the cropped file.
3. **Tools first.** `validate-writing.js` and `verify-writing.js` must pass; every WARN is explained (OCR noise vs real difference) after looking at the page image.
4. **Independent check.** The `ielts-writing-verifier` agent must return `VERDICT: CLEAN` before you report.
5. **Take the exam locally** with the real image: start screen takes the minutes, timer ticks, image shows, word count is right, draft survives refresh and is cleared after submit, Download and Copy work, VS Code dark theme is the default.
6. **Reading must not break.** Never edit `system/player/player.html` or Reading tools. Rebuilding a Reading test must give byte-identical HTML.
7. **Report honestly.** Per test: built, tool-verified, verifier verdict, local result, commit hash, doubts.
