# IELTS Reading Exam Maker

Turn screenshots of IELTS Reading material into a computer-based IELTS Reading test you can take in your browser.

## Use it
1. Open this folder in your AI tool (Claude Code, GitHub Copilot, Antigravity).
2. Attach the screenshots and say: **"make me a reading test"**.
3. The AI creates `tests/<name>.json` and builds `exams/<name>.html`.
4. **Double-click `exams/<name>.html`** and take the exam. Results appear when you press Submit.

## Folders
| Folder / file | What it is |
|---|---|
| `exams/` | Ready-to-open exams. Double-click one. (Generated; safe to delete and rebuild.) |
| `tests/` | The test data, one `.json` per test. This is what the AI writes. |
| `player/player.html` | The exam page itself. Fixed; the AI should not edit it per test. |
| `tools/` | `validate-test.js` checks a test file. `build-exam.js` makes the exam page. |
| `docs/PRD.md` | Product requirements. |
| `AGENTS.md` | Short instructions for any AI tool. |
| `.claude/`, `.github/`, `.agent/` | Instruction files for Claude Code, GitHub Copilot and Antigravity. They must stay at the top level. |

## Commands (needs Node.js)
```
node tools/validate-test.js tests/<name>.json
node tools/build-exam.js    tests/<name>.json
```
No Node? Open `player/player.html` and choose the `.json` file instead.

Everything runs in your browser. Nothing is uploaded. Keep the test files private: they contain book content.
