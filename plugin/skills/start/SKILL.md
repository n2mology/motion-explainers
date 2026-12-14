---
name: start
description: Use when a person wants to make an explainer (a talk, a deck, a visual guide about a subject) with the motion-explainers starter, and the starter is not yet in a folder they work in. Gets the starter into a folder they name, then hands over to its START.md.
license: MIT
---

# Get the motion-explainers starter

This plugin holds only this skill; the starter itself is a separate download. The work happens in a folder of the person's own, never in the plugin's install folder.

1. If the current folder already holds the starter (it has `AGENTS.md`, `engine/` and `tools/`), read its `START.md` and follow it.
2. Ask the person where the starter should go, offering a default: a folder named `motion-explainers` in their home folder. Wait for the answer before you fetch anything.
3. Get it into that folder, with a default (if the folder already holds the starter from an earlier try, skip to action 4):
   - **Clone** it with git (the default when git is installed): `git clone https://github.com/n2mology/motion-explainers <folder>`.
   - **Fork** it first and clone the fork, only if they want their own copy online. Help with GitHub only if they ask.
   - **Download the ZIP** (no account or git needed) from `https://github.com/n2mology/motion-explainers/archive/refs/heads/main.zip`, or with **Code > Download ZIP** on the repo page. It unpacks to `motion-explainers-main/`: rename that to the chosen folder. Downloading and unpacking take `curl` and `unzip`, or PowerShell's `Invoke-WebRequest` and `Expand-Archive`.
4. Stop here, even if the folder is inside the one this session started in, or you have moved into it with `cd`. An agent loads the starter's rules (`AGENTS.md`) only when a session starts in a folder that already holds them: this session started before the starter arrived, so it has not loaded them, and nothing it does now will. Tell the person, in plain words, to open a terminal in the folder and start their agent there (`cd <folder>`, then `claude` or `codex`), or, in a desktop app or editor, to open that folder as the project and start a new chat there. Give the folder's full path (on Windows `~` means nothing), and give them the sentence to type, with their topic filled in: *help me make an explainer about <topic>*. Say what happens next: the new session finds the starter in that folder and goes straight to making the project, so it won't ask where the starter goes. Don't run `npm install` or make a project from here.
