# PRD: IELTS Screenshot-to-Exam Web App

Status: Draft v1 | Date: 2026-12-04

## 1. Goal
Turn IELTS practice screenshots into a private, exam-style test page where the user can sit the test and get instant, easy-to-read results.

## 2. User
A solo IELTS candidate (the owner). One user, no accounts.

## 3. Workflow
1. The user sends screenshots (passage + questions) and asks for a test.
2. Claude extracts the passage, questions, options and answers.
3. Claude builds one self-contained web page and gives a link or file.
4. The user takes the test, submits, and sees results.

## 4. Scope (Version 1)
- **Reading only.** Listening, Writing and Speaking are later versions.
- One page per set of screenshots.

## 5. Screen layout (modelled on the OneIELTS computer-delivered test)
- Header: test name, countdown timer, Notepad, Fullscreen, Menu, Submit.
- Part banner (for example "Part 3: Read the text and answer questions 27-40").
- Split screen: passage on the left, questions on the right, draggable divider.
- Bottom bar: question navigator (answered questions marked), previous/next arrows.
- Select text to get **Note** and **Highlight** popup.
- Notepad side panel listing all notes, with search.
- Menu: Contrast, Text size, Test instructions, Save & Exit.
- Submit asks for confirmation and warns about unanswered questions.

## 6. Question types
- Multiple choice (single answer, A-D)
- Multiple choice (choose TWO or more)
- True / False / Not Given
- Yes / No / Not Given
- Matching headings / information (drag and drop or dropdown)
- Summary completion from a word list (letters A-J)
- Gap fill / sentence completion / short answer (typed, with word limit)
- Table / diagram label completion

## 7. Results screen
- Raw score out of total (for example 31/40) and approximate Reading band.
- Per-question review: user answer, correct answer, right or wrong.
- Option to retake the test or review the passage with highlights.

## 8. Answer key rules
- Use the official key if the user supplies one.
- Otherwise Claude derives answers from the passage and labels the key **unofficial**.
- The user can send corrections and the key is updated.

## 9. Data and privacy
- Private link or local file only. No public sharing, because source material is copyrighted book content.
- Answers and timer state kept in the browser (local storage) so a refresh does not lose progress.
- Score history: **open decision** (see section 12). Default for v1: stored locally in the browser.

## 10. Out of scope (for now)
Accounts, public test library, teacher marking, Writing/Speaking scoring, automatic OCR upload by the user (Claude reads the screenshots).

## 11. Success checks
- Every question in the screenshots appears, in order, with the correct input type.
- Every answer type can be entered and changed before Submit.
- Scoring matches the answer key.
- Timer, highlight, notes and navigator all work.
- Usable on desktop and tablet; phone is best effort.

## 12. Open questions
1. Saved score history across tests, or one-time results only? (Default: local, in browser.)
2. Desktop only, or phone too? (Default: desktop and tablet.)
3. Should the test timer match the real exam (20 min per passage, 60 min full test) or be adjustable?
4. First build: Passage 3 "The persistence and peril of misinformation", Q27-40, from the 5 screenshots already shared.
