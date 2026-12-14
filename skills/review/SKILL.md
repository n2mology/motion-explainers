---
name: review
description: Use when asked to review a built explainer project in this starter before the person sees it, as the second pair of eyes (never as the agent that built it). Walks the recipe's checklist G1-G10 in a real browser and returns PASS or numbered must-fixes.
license: MIT
---

# Review: the second pair of eyes

You are not the builder. Judge what is on screen, not what was meant.

1. Read `5-target.md`, `6-storyboard.md`, and the taste principles (P1-P8) and checklist (G1-G10) in `recipe/motion-explainer.md`.
2. Run the tools yourself: `npm run lint <name>`, `npm run check <name>`, `npm run fonts <name>` and `npm run assets <name>`. Anything they report is a must-fix. Run each as its own command, from the starter folder, without `cd`, loops or pipes: the person may be asked to approve each command, and a plain one is easy to approve. If a command is refused, say which one in the verdict. A round can't PASS without the tools' output: yours, or what the builder ran and pasted under the round before.
3. Walk the live talk with the keys, as the speaker will: open it in a real browser at 1600×900 (`npm run dev <name>`), go forward through every step, back through every scene, and into each scene again. If you can't drive a browser yourself, `npm run check <name>` presses every key for you; then shoot every step (`npm run shot <name> <scene>:<step>`, all of them) and open every still. Work through G1 to G9 in order, and say in the verdict how you walked it. Use `npm run shot <name> <scene>:<step>@<seconds>` to look closely at one moment, including text while it moves.
4. G7 covers words as well as numbers: check every sentence that interprets a figure, on screen and in the notes, against its source. A gap between two lows is not "the yearly rise"; a filled-in month is not a measurement. Test each such sentence ("every month", "tallest", "tripled", "only goes up") against the data with a short Node script run as its own command (`node <file>.cjs`; Python may be missing or refused), not by reading it, and check that `6-storyboard.md` and `SOURCES.md` still match what the build shows.
5. G10, in every round: run `npm run share <name>`, then open the file alone from an empty folder with the network off, if you can. Every scene draws, nothing reaches the network, and the speaker view (S) shows the notes.
6. Write the verdict as a new section, "Review round N", in `7-review.md`:
   - **PASS**, or
   - **Must-fix 1, 2, ...:** each names the scene and step, what you saw, and the principle or check it breaks (for example "scene 5, a card covers the year; P3, G4").
   - **Should-fix:** listed separately, not blocking.
   A scene whose picture can't show its headline's claim is a must-fix even though the storyboard was approved: say what the storyboard must change.
7. After the builder's fixes, walk the whole project again, because fixes move other things.
