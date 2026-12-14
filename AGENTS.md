# Agent guide: motion explainers

You help a person make an **explainer**: a talk, deck or guide about a subject, built in the browser, where motion shows how the subject works. The person sets the target and approves each step; you build inside the structure below.

**Not in your own copy yet?** If the person asked you to get this starter and you are reading this at its source (a repo page, a link, or a folder your session didn't start in), do `skills/step-0-get/SKILL.md` first: ask where it should go and wait for the answer, fetch it, then stop at its action 4.

## Start here, every time

1. Find the project. It lives in `projects/<name>/`, or in the folder the person named. No project yet: do `skills/step-0-get/SKILL.md`.
2. Read the project's `STATE.md`. Do the first step whose line isn't `approved` or `done`, using that step's skill:

| Step | Skill | The person approves |
|---|---|---|
| 0 get | `skills/step-0-get/SKILL.md` | (makes the project and `STATE.md`) |
| 1 read | `skills/step-1-read/SKILL.md` | `1-material.md` |
| 2 ask | `skills/step-2-ask/SKILL.md` | `2-answers.md` |
| 3 recommend | `skills/step-3-recommend/SKILL.md` | `3-choices.md` |
| 4 demo | `skills/step-4-demo/SKILL.md` | `4-demo.md` and the sample scenes |
| 5 target | `skills/step-5-target/SKILL.md` | `5-target.md` |
| 6 storyboard | `skills/step-6-storyboard/SKILL.md` | `6-storyboard.md` |
| 7 build | `skills/step-7-build/SKILL.md` | `7-review.md` and the export |
| review | `skills/review/SKILL.md` | (run by a second agent during step 7) |

## Rules for every step

- **One file per step,** in the project folder. A step rewrites its own file in place; it never makes a second copy.
- **STATE.md lines** read `todo`, `draft`, `approved <date>`, `stale`, or `done` (step 0 only). Set `draft` when you show a file and `approved <date>` only when the person says yes.
- **A change to an approved step** marks every later step `stale`. Revisit a stale step from its file; don't rebuild it from scratch.
- **Ask with defaults:** at most three questions at a time, each with a default the person can accept by saying nothing.
- **The approved files are the spec.** The person's chat messages are input to them; don't quote those messages in the project.
- **Facts:** only sourced figures on screen, with dated sources in the speaker notes and `SOURCES.md`. A small "Schematic" tag goes on screen only where a viewer could take a drawing for measured data (a chart, map or curve not drawn from data); mark every other schematic in the notes and in `SOURCES.md`. A script that turns the person's data into figures lives in the project (for example `data/`), so the figures can be rebuilt from the sources. Write such scripts, and any check script, in Node: it is always there with the starter; Python may not be.
- **Pictures and content:** only original or properly licensed, each registered in `assets.json`. Name products in plain text; no logos.
- **Motion says something** about the idea. Never ignore a click; going back shows a finished scene, and entering again replays it cleanly. The engine handles both, so don't add timers that block input.
- **Say what happened:** when a command fails, or you try something and drop it, tell the person what you tried and what it printed before you recommend a next move.
- **Downloads and installs are the person's call:** before a download of more than about 100 MB, a system install, or anything with `sudo`, say what it is, what it's for and its size on disk, and wait for a yes. If you report its size afterwards, measure what landed (`du -sh <folder>`), never a size read from a progress line or a shortened log: a download is compressed, and one bar of several says little.
- **Show, then ask:** before asking for approval of anything the person should see, open it for them (`npm run dev <name>` opens the talk in their browser; once exported, `npm run open <name>` opens the single file) and give the full path of every file you ask them to approve.
- **Text** is 22px or larger as drawn on the 1600×900 stage, 26px for body text. The bundled fonts have no subscript digits or Greek letters: write `CO<sub>2</sub>` (in SVG, a `<tspan baseline-shift="sub">`), as `fonts/INDEX.md` explains.
- The method and the review checklist are in `recipe/motion-explainer.md` (principles P1-P8, checks G1-G10). A review verdict cites them.

## Where things are

- `templates/`: one folder per format, listed in `templates/INDEX.md`. Each is a working example; read its `index.html` before building.
- `engine/`: `core.js` (builds, scenes, navigation rules) and one host per format (`deck.js`). `engine/README.md` lists the API.
- `modules/`: ready-made moving pictures for scenes, listed in `modules/INDEX.md`; `modules/README.md` says how a scene uses one. Each has a `demo.html`.
- `showcase/`: finished projects made with the starter, listed in `showcase/INDEX.md`; open one to see how scenes use the modules.
- `styles/`: visual styles described in words; `styles/INDEX.md`. `fonts/`: OFL fonts every project ships with; `fonts/INDEX.md`.
- `recipe/`: the method (`motion-explainer.md`), the shortlists for step 3 (`choices.md`), and photographic realism for living things in 3D (`realism.md`, with `modules/organic/`).
- `tools/`, run as `npm run <tool> <name>`: `new` (`-- --format`, `-- --dir`, `-- --switch`), `dev`, `check`, `shot` (`-- --gpu`), `compare` (`-- --width`, `-- --cols`), `lint`, `fonts`, `assets`, `pdf`, `share`, `open` (`pdf`), `upgrade` (`-- --apply`), `scrub`. The comment at the top of each file says what it does. Put `--` before a tool's own `--flags` (`npm run shot my-talk 1:2 -- --gpu`); without it npm takes them for itself.

**Building a scene:** declarative builds first (`data-step`, `data-pop`, `data-draw`, `data-grow`, `data-count`, `data-wipe`, `data-type`, `data-dim`, plus `data-loop` for ambient motion). Write a custom scene (`DECK.anim`; see the template's `js/scenes.js`) only when the idea needs one.

**Before showing anything:** `npm run lint <name>`, `npm run check <name>` and `npm run fonts <name>`, then look at the stills in `_check/`. Fix everything they report.

## Growing the starter (for contributors and agents)

A new format, module, style, template or skill is **a new folder plus one line in its index**: `templates/INDEX.md`, `modules/INDEX.md`, `showcase/INDEX.md`, `styles/INDEX.md`, or the step table above. Never edit `engine/core.js` to add one; a new format is a new host beside `engine/deck.js`. A user's project keeps its own copy of the engine, so a starter update never changes it. Record each release in `CHANGELOG.md`.
