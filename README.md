# Motion Explainers

**You need a coding agent that can edit files and open a browser, for example Claude Code or Codex. A chat window alone can't build or test it.**

Make **explainers that move**: talks and decks where each click builds the next piece of an idea, and the motion shows how the subject works. They run in your web browser, work offline, export to PDF, and travel as a single HTML file.

To see what you can make, open the examples on the [Motion Explainers site](https://n2mology.github.io/motion-explainers/). Each one was made with this starter and a coding agent, and it plays in your browser.

![Three slides from the demo deck "Using AI for Science", in three styles, and a protein drawn in 3D from the "Let's recap on AI" showcase](docs/demo.jpg)

*Three slides from the demo deck "Using AI for Science" and, bottom left, a protein drawn in 3D from the showcase "Let's recap on AI". Both come with the starter.*

## With your agent (the usual way)

Give your agent this sentence:

> Get the motion-explainers starter (`https://github.com/n2mology/motion-explainers`) and help me make an explainer about *your topic*. Read its START.md first.

The agent gets the starter into a folder you choose. If your agent was started somewhere else, it asks you to start it again in that folder and tells you what to say, because it reads the starter's rules only there. Then it installs the starter and makes a project folder. It reads your material (a paper, figures, data, notes) before asking anything, asks at most three questions, recommends a format and style, and shows you a short demo. Then it writes a storyboard for your yes, builds, has the result checked by a second agent, and exports it. You approve one short file at each step, so you can stop and come back at any point: open the folder in your agent again and say *continue my project <name>*.

An agent that can read web pages can also start from the starter's site: *Read `https://n2mology.github.io/motion-explainers/start.md` and help me make an explainer about your topic.* The site also has the showcases to open and the recipe the agent follows.

You can also add the starter to your agent as a plugin. It adds one skill, `start`, which fetches the starter into a folder you name, then hands over to `START.md`:

- **Claude Code:** `/plugin marketplace add n2mology/motion-explainers`, then `/plugin install motion-explainers@motion-explainers`.
- **Codex:** `codex plugin marketplace add n2mology/motion-explainers`, then `codex plugin add motion-explainers@motion-explainers`.

## By hand (about 5 minutes to the demo)

1. **Install two things,** if you don't have them already:
   - [Node.js](https://nodejs.org) (the LTS version).
   - Google Chrome or Microsoft Edge.
2. **Get the starter:** on GitHub, click the green **Code** button and choose **Download ZIP**, then unzip it. If you use git, clone it instead. Open a terminal in the folder:
   - **Windows:** open the folder in File Explorer, click the address bar, type `cmd` and press Enter.
   - **Mac:** right-click the folder in Finder and choose *New Terminal at Folder*. If that option isn't there, open Terminal (Applications › Utilities), type `cd ` with a space after it, drag the folder into the window and press Return.
   - **Linux:** right-click in the folder and choose *Open in Terminal*.
3. **Run:**
   ```
   npm install
   npm run dev
   ```
   The demo deck opens in your browser. Click or press the right arrow to step through it. The terminal keeps running while you look; press **Ctrl+C** there to stop it.
4. **Make your own:** `npm run new my-talk`, then `npm run dev my-talk`, and edit `projects/my-talk/index.html` (it explains how it is built).

## Commands

```
npm run new my-talk      # a new project in projects/my-talk/, copied from the deck template
npm run dev my-talk      # opens it in the browser (reload the page after edits)
npm run check my-talk    # tests every click, going back, fast clicking, text size and overlaps; saves screenshots
npm run shot my-talk 3:2 # a screenshot of scene 3 after its 2nd click
npm run lint my-talk     # finds common mistakes in the scene code
npm run fonts my-talk    # shows which font each piece of text is really drawn in
npm run assets my-talk   # checks every picture is registered with its source and licence
npm run pdf my-talk      # a PDF with every build shown
npm run share my-talk    # the whole talk in one HTML file that opens offline; tested before you send it
npm run open my-talk     # opens that file in your browser (add pdf for the PDF); under WSL, in your Windows browser
npm run upgrade my-talk  # shows what a newer engine would change in this project; add -- --apply to take it
npm run site             # builds site/: the showcase gallery, the start page and the recipe, as GitHub Pages serves them
```

`npm run dev` without a name opens your newest project (the demo, until you have one of your own); `npm run dev demo` always opens the demo. For a moment just after a click, add the seconds: `3:2@0.5` is half a second after scene 3's 2nd click. Your projects live in `projects/`, and that folder is never uploaded if you put the starter on GitHub, so your own talks stay on your computer. Each project is self-contained, with its own copy of the engine and fonts: copy it anywhere and open `index.html`.

**While presenting:** right arrow, space, a click or a presentation clicker moves to the next build; left goes back. **S** opens the speaker notes, **F** goes full screen, **Esc** shows all slides.

## What's inside

| Folder | What it holds |
|---|---|
| `START.md`, `AGENTS.md`, `skills/` | What your agent reads: the entry page, the rules, and one short skill per step. |
| `recipe/` | The method behind a good explainer, with eight taste principles and a review checklist, plus the shortlists the agent recommends from, and a recipe for photographic realism in 3D. |
| `templates/` | One working example per format (`templates/INDEX.md`). The deck template is also the demo. |
| `engine/` | `core.js` runs the builds; a host per format (`deck.js` for decks) runs them on the page. `engine/README.md` lists the API. |
| `modules/` | Ready-made moving pictures a scene drops in: a self-assembling brain, a year rail, a node field, a trend curve, race bars, a protein, a glossary globe, a time-lapse landscape. Open `modules/index.html` to see them play (`modules/INDEX.md`). |
| `styles/` | 33 visual styles described in words, from newspaper charts to glowing wireframes (`styles/INDEX.md`). |
| `fonts/` | Free (OFL) fonts that ship with every project. |
| `tools/` | The commands above. |
| `projects/` | Your projects (not tracked by git). |
| `plugin/`, `.claude-plugin/` | The Claude Code and Codex plugin: one skill that fetches the starter. You don't need it once you have this folder. |

**How a slide builds:** add `data-step="1"` to anything that should appear on the first click, `data-step="2"` for the second, and so on. There are also `data-pop`, `data-draw` (lines draw themselves), `data-count` (numbers count up), `data-type` (text types on), `data-wipe`, `data-grow` and `data-dim`. `data-loop="float"` (or `pulse`, `spin`, `drift`, `blink`, `flow`) keeps something gently moving until the next click. For anything more elaborate, use a module from `modules/` or see the custom scenes in `templates/deck/js/scenes.js`.

## If something goes wrong

- **"No Chrome, Edge or Chromium browser was found":** install Chrome or Edge, or run `npx playwright-core install chromium`. If a browser is installed somewhere unusual, tell the tools where its program file is with `CHROME_PATH`:
  - Mac or Linux: `CHROME_PATH=/path/to/chrome npm run check`.
  - Windows: `set CHROME_PATH=C:\path\to\chrome.exe`, then run the command.
  - WSL (Linux inside Windows): the tools can't drive Windows Chrome or Edge for their tests and pictures, so they need a Linux browser. Run `npx playwright-core install chromium`; if it then fails to start for missing libraries, run `sudo npx playwright-core install-deps chromium`. Opening a talk to look at it is different: `npm run dev` and `npm run open` open it in your Windows browser.
- **`npm` is not recognised:** Node.js isn't installed, or the terminal was opened before you installed it. Open a new terminal.

## Updating

Run `git pull`. For a ZIP copy, which has no git history, download the new ZIP, unzip it and move your `projects/` folder into it; your projects are never changed, and `npm run upgrade <name>` brings one up to date when you choose. `CHANGELOG.md` lists what changed.

## Licence

The code is MIT-licensed (see `LICENSE`); showcase text and drawings are CC BY 4.0. It uses [Reveal.js](https://revealjs.com) (MIT) and [GSAP](https://gsap.com) (GSAP's own no-charge standard licence, not MIT), both installed by `npm install` and copied into each project. `NOTICE.md` has the details. Only use pictures and content in your projects that you have the right to use.
