# EXAM TIME RULES (mandatory, every AI tool)

The user sends: the passage screenshots, the question screenshots, the **answer** screenshots, and the **time** they want.
Usually it is Part 3. Sometimes Part 2 only, Part 1 only, or all 3 parts.

1. **The time comes from the user.** Set `durationMinutes` in the test file to exactly the minutes the user gave for this exam. Never choose it yourself.
2. **Full 3-part test:** if the user sends all three parts and gives no time, use **60 minutes**, as in the real IELTS Reading test, and say so. One total time for the whole test.
3. **A single part (1, 2 or 3) with no time given:** do NOT guess. Ask the user how many minutes before building.
4. **Answers come from the user's answer screenshots.** Use them as the official key (`"answerKey": "official"`). Do not guess answers when a key was given. If the key is missing or unreadable, ask for it.
5. **A countdown timer must always show at the top of the exam** and must really tick every second (mm:ss, for example 19:58). It also shows the time used so far, turns red in the last 5 minutes, and the exam submits itself at 00:00. The player already does this: never remove or break it.
6. **Everything must look and behave like the real computer-delivered IELTS Reading test.**
7. After building, tell the user the time that was set, and check that it matches what they asked for.
