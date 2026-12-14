---
name: step-4-demo
description: Use at step 4 of a project in this starter (STATE.md shows "4 demo" not yet approved). Builds two or three sample scenes in the chosen format and style, shows them in the browser, and writes 4-demo.md.
license: MIT
---

# Step 4: a short demo before the real build

1. Read `3-choices.md`. Read the project's `index.html` (it explains how a scene is built) and `engine/README.md`.
2. Choose two or three sample scenes that test the choices: the opening, one scene with a real figure from the material, and the hardest scene if one needs custom motion. A sample is a probe: small, and only the part that might not work.
3. Replace the template's scenes in the project with the samples, in the chosen style. Use the declarative builds first (see `AGENTS.md`). The template stays in `templates/<format>/` if you want to copy from it.
4. Run `npm run lint <name>`, `npm run check <name>` and `npm run fonts <name>`, and fix everything they report. Look at the stills in `_check/` yourself.
5. Make stills of each sample's key moments with `npm run shot <name> <scene>:<step>`. They stay in the project's `_shots/` folder; leave them there, because pictures outside the generated folders must be registered in `assets.json`.
6. Open the samples for the person: start `npm run dev <name>` in the background (it keeps serving until stopped), then read the lines it prints. They give the address and the keys, and say whether the talk opened in the person's browser (under WSL, their Windows browser). Tell the person what happened. Don't hand them the command as the plan. Only if it says it couldn't open a browser, tell them what it tried, quoting the lines it printed, and give them the address.
7. Write `4-demo.md`: what each sample shows (with the paths of its stills in `_shots/`), which choice it tests, what to look at, and up to three questions, each with a default.
8. Set `4 demo: draft` and ask what to change. Apply changes and show again. If a change alters a choice, update `3-choices.md` and say so.
9. When they approve, set `4 demo: approved <date>`.

Next: `skills/step-5-target/SKILL.md`.
