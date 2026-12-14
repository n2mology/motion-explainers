---
name: step-0-get
description: Use when a person wants to make an explainer (a talk, a deck, a visual guide) with this starter and has no project yet, or the starter isn't on their computer yet. Gets the starter, installs it and makes the project folder with its STATE.md.
license: MIT
---

# Step 0: get the starter and make a project

This needs a coding agent that can edit files, run commands and open a browser. If you can't do those, say so in one line and stop: the person needs an agent that can.

1. If the current folder already holds the starter (it has `AGENTS.md`, `engine/` and `tools/`), skip to action 5.
2. Ask the person where the starter should go, offering a default: a folder named `motion-explainers` in their home folder. Wait for the answer before you fetch anything.
3. Get it into that folder, with a default (if the folder already holds the starter from an earlier try, skip to action 4):
   - **Clone** it with git (the default when git is installed): `git clone https://github.com/n2mology/motion-explainers <folder>`.
   - **Fork** it first and clone the fork, only if they want their own copy online. Help with GitHub only if they ask.
   - **Download the ZIP** (no account or git needed) from `https://github.com/n2mology/motion-explainers/archive/refs/heads/main.zip`, or with **Code > Download ZIP** on the repo page. It unpacks to `motion-explainers-main/`: rename that to the chosen folder. Downloading and unpacking take `curl` and `unzip`, or PowerShell's `Invoke-WebRequest` and `Expand-Archive`.
4. Stop here, even if the folder is inside the one this session started in, or you have moved into it with `cd`. An agent loads the starter's rules (`AGENTS.md`) only when a session starts in a folder that already holds them: this session started before the starter arrived, so it has not loaded them, and nothing it does now will. Tell the person, in plain words, to open a terminal in the folder and start their agent there (`cd <folder>`, then `claude` or `codex`), or, in a desktop app or editor, to open that folder as the project and start a new chat there. Give the folder's full path (on Windows `~` means nothing), and give them the sentence to type, with their topic filled in: *help me make an explainer about <topic>*. Say what happens next: the new session finds the starter in that folder and goes straight to making the project, so it won't ask where the starter goes. Don't run `npm install` or make a project from here.
5. Check that Node.js is installed (`node --version`). If it isn't, give the person https://nodejs.org (the LTS version) and wait. The tools also need Chrome, Edge or Chromium; `npm run check` says if none is found and how to get one. A browser download is the person's call: tell them its size on disk (Playwright's Chromium takes about 900 MB) and wait for a yes.
6. Run `npm install`.
7. Ask for a short project name in lowercase letters, digits and dashes, offer one from the topic, and wait for the answer. Run `npm run new <name>`. To keep the project in another folder, run `npm run new <name> -- --dir <folder>`; the tools still find it by its name.
8. The project folder now has `STATE.md` with one line per step. Every later step works in that folder and updates its own line.
9. Tell the person, in two lines, what comes next: you read their material first, then ask only what it leaves open. Ask them to put their paper, figures, data or notes in the project folder, or to give you their paths.

Next: `skills/step-1-read/SKILL.md`.
