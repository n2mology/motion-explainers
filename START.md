# Start here (for the agent)

You were asked to help someone make an explainer with this starter: a talk, deck or guide about a subject, built in the browser, where motion shows how the subject works. This page gets you from nothing to a project folder. After that, `AGENTS.md` runs the work.

**What you need:** the ability to edit files, run commands in a terminal and open a browser. If you are a chat window without those, tell the person in one line that they need a coding agent that can, and stop.

## Get the starter

1. If you are already in a folder with `AGENTS.md`, `engine/` and `tools/`, you have it. Skip to "Make the project".
2. Ask the person where the starter should go, offering a default: a folder named `motion-explainers` in their home folder. Wait for the answer before you fetch anything.
3. Get it into that folder, with a default (if the folder already holds the starter from an earlier try, skip to action 4):
   - **Clone** it with git (the default when git is installed): `git clone https://github.com/n2mology/motion-explainers <folder>`.
   - **Fork** it first and clone the fork, only if they want their own copy online. Help with GitHub only if they ask.
   - **Download the ZIP** (no account or git needed) from `https://github.com/n2mology/motion-explainers/archive/refs/heads/main.zip`, or with **Code > Download ZIP** on the repo page. It unpacks to `motion-explainers-main/`: rename that to the chosen folder. Downloading and unpacking take `curl` and `unzip`, or PowerShell's `Invoke-WebRequest` and `Expand-Archive`.
4. Stop here, even if the folder is inside the one this session started in, or you have moved into it with `cd`. An agent loads the starter's rules (`AGENTS.md`) only when a session starts in a folder that already holds them: this session started before the starter arrived, so it has not loaded them, and nothing it does now will. Tell the person, in plain words, to open a terminal in the folder and start their agent there (`cd <folder>`, then `claude` or `codex`), or, in a desktop app or editor, to open that folder as the project and start a new chat there. Give the folder's full path (on Windows `~` means nothing), and give them the sentence to type, with their topic filled in: *help me make an explainer about <topic>*. Say what happens next: the new session finds the starter in that folder and goes straight to making the project, so it won't ask where the starter goes. Don't run `npm install` or make a project from here.

## Make the project

1. Check for Node.js (`node --version`). If it is missing, give the person https://nodejs.org (the LTS version) and wait.
2. Run `npm install`. The tools also need Chrome, Edge or Chromium; `npm run check` says if none is found and how to get one. A browser download is the person's call: tell them its size on disk (Playwright's Chromium takes about 900 MB) and wait for a yes.
3. Ask the person for a short lowercase name for the project, offering one from the topic, and wait for the answer. Run `npm run new <name>` with it. It makes `projects/<name>/` with a `STATE.md`.

## Then

Read `AGENTS.md` and follow it. It sends you through eight short steps, one skill each in `skills/`. The person approves a file at each step, and you build only after they have approved the storyboard. Ask them for their material (a paper, figures, data or notes) now; step 1 reads it before you ask anything else.
