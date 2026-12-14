---
name: step-7-build
description: Use at step 7 of a project in this starter (STATE.md shows "7 build" not yet approved). Builds from the approved storyboard, tests it, has it reviewed, exports it, tests the export offline, and writes 7-review.md.
license: MIT
---

# Step 7: build, review, export

1. Read `6-storyboard.md` (the spec), `3-choices.md`, the project's `index.html` and `engine/README.md`. Read sections 7 to 9 of `recipe/motion-explainer.md`.
2. Build the scenes in the storyboard's build order, riskiest first, reusing the demo scenes. Use the declarative builds first, then a module if `modules/INDEX.md` exists and lists one that fits, and a custom scene only where the idea needs one.
3. Put each scene's sources in its speaker notes (`<aside class="notes">`) and in `SOURCES.md`. Register every picture in `assets.json` and run `npm run assets <name>`.
4. Check the on-screen words against step 5 of the recipe: few, plain, nothing the speaker will say anyway, nothing under 22px.
5. Run `npm run lint <name>`, `npm run check <name>` and `npm run fonts <name>`. Fix everything they report, then look at the stills in `_check/` yourself.
6. Get a review from someone other than the builder: start a separate agent or subagent with `skills/review/SKILL.md`, and give it the project path, `5-target.md` and `6-storyboard.md` but not your own opinion, and don't tell it what the person approved. Start a fresh reviewer for each round. If your setup can't start one, do the review yourself and tell the person it was a self-review. If the reviewer says it couldn't run a tool, run `npm run lint <name>`, `npm run check <name>`, `npm run fonts <name>` and `npm run share <name>` yourself, paste what they print under that round in `7-review.md`, and point the next reviewer to it.
7. Fix every must-fix, and every should-fix that weakens the one-line point in `5-target.md`. Run the tools again, and ask for another review round, even when the fixes look small. Repeat until a round says PASS.
8. Export: `npm run pdf <name>`, and `npm run share <name>` for the single file, which tests itself offline.
9. In `7-review.md` the reviewer writes each "Review round N". Add under each round what you changed, and at the end the export paths and sizes. Keep one line at the top, `Status now:`, that says where the review stands (for example "round 2 PASS", or "round 1 not a full review, round 2 to come"), so the top never contradicts the latest round.
10. Show the person the talk: `npm run open <name>` opens the exported single file in their browser, with no server needed, and prints its full path (under WSL, also the path to use from Windows). Tell them what it printed, with both paths when it prints two (under WSL their Windows apps need the `\\wsl.localhost\...` one), and give the PDF the same way (`npm run open <name> pdf`). Only if it couldn't open the file, quote what it tried and give the path to use. When you say what was checked, name what ran and who ran it ("`npm run check` pressed every key", "the reviewer read the sizes in the CSS"), not more. List any should-fix you left, each with the change you recommend as its default. Set `7 build: draft`, and apply their notes. If a note changes the storyboard, update `6-storyboard.md` first.
11. Ask for approval only when the latest round says PASS. If it doesn't, say so in one line the person must answer, such as "The review didn't finish (<why>). Approve anyway?", and write their answer under that round. When they approve, set `7 build: approved <date>`.
