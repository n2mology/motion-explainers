---
name: step-1-read
description: Use at step 1 of a project in this starter (STATE.md shows "1 read" not yet approved). Reads the person's material before asking anything, and writes 1-material.md with the claims, figures, terms and a rough target.
license: MIT
---

# Step 1: read the material first

1. Gather what the person gave you: files in the project folder, paths and links. Copy the person's files into the project's `material/` folder (ask first if they are very large or private), so the project holds its own sources, and keep any script you write to read them in the project too. Write it in Node (`node data/<name>.cjs`): Node is always there with the starter, while Python may be missing and asks the person for approval each run. If the files are outside the folder your session can reach and reading or copying them is refused, don't stop there: give the person one copy command to run, with both full paths filled in (`cp -r <their folder>/. <project>/material/`), and go on once they have. Read all of it before asking anything. Read a paper whole, with its figures and captions. Open data files and note what they hold. Read every flag the file's header defines (for example a negative day count, deviation or uncertainty marking a filled-in value), and count each, not only the first one you meet. If the header says a flag means "unknown" for part of the record (an older source with no day counts, say), write that down, and don't count filled-in values from only the part that has flags.
2. If there is no material, ask for it once. If the person has only a topic, gather a small set of facts and figures yourself from primary sources you read, each with its source and date, so steps 3 and 4 have something real to work with. Mark them *found by the agent* in `1-material.md` for the person to confirm.
3. Write `1-material.md` in the project folder with these sections:
   - **Found:** each item and its path, one line each.
   - **Claims:** the points the explainer could make, each with where it comes from (page, figure, table). Mark any you couldn't tie to the material.
   - **Figures:** the ones that could appear, and whether each would be redrawn as a moving build or shown as an image.
   - **Terms:** words the audience may not know.
   - **Rough target:** audience, purpose, length and venue, as far as the material shows. Mark each one *from the material* or *a guess*.
   - **Gaps:** what the material doesn't settle. Step 2 asks about these.
4. Keep it to a page the person can read in two minutes.
5. Set `1 read: draft` in STATE.md. Give the file's path and a three-line summary, and ask the person to correct or approve it.
6. Apply their corrections to the same file. When they approve, set `1 read: approved <date>`.

Next: `skills/step-2-ask/SKILL.md`.
