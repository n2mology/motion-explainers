# Recipe: the motion explainer

A motion explainer is a talk that teaches one subject to a room, with a speaker in front of the slides. The slides carry pictures that move; the speaker carries the sentences. This recipe is the method, and it applies to any explainer in any style from `styles/`. It is written for decks; for another format read "scene" for slide and "scroll stop" for click.

In this repo the method runs as eight steps in `skills/` (see `AGENTS.md`), and each step leaves a file in the project folder for the person to approve.

The first half is the method, in the order the work happens. The second half is the taste: eight principles. The last section is the checklist a reviewer uses before the deck reaches the speaker, so a verdict can name the principle a slide breaks.

## Who does what

- **The speaker** owns the talk. They give the brief, veto the design reading and say yes to the final deck.
- **The builder** researches, writes the design reading and builds.
- **The reviewer** checks the build in a real browser and returns a verdict. The reviewer must be a different person or agent from the builder, because an author checking their own slides sees what they meant to draw.

One agent can play builder for a small talk, but the review step always needs a second pair of eyes.

## The method

### 1. Brief

Before any slide, learn four things: who is in the room, what they should leave believing or able to do, how long the talk runs, and where it is given (a projector, a shared screen, a file sent afterwards). Write them down (`1-material.md` holds the first guess, `5-target.md` the settled version). Everything later is judged against them.

### 2. Pacing: the speaker leads

Plan 20 to 25 minutes as a run of scenes. A scene plays on its own once the slide lands, and the speaker talks over it. Put a click only where the talk has a natural break, or where the speaker wants to reveal something at the moment they say it. A slide with eight clicks is usually a slide where the speaker is waiting on the deck.

Write the outline as one line per slide plus its clicks, then read it aloud against a clock. If a scene runs by itself for a minute or more, a click must still skip it forward to the next resting point, and the slide must never ignore a click.

### 3. Facts: dated sources, an as-of line, nothing unsupported on screen

Research every claim the slides make, before the design reading.

- Each figure gets a source with a date, and each slide that shows changing figures gets an as-of date ("latest figure reported by <month year>").
- Mark each line in the research file as **sourced**, **sourced as an estimate**, or **not supported**. A not-supported line stays off the screen. If it matters, the speaker can say it with a caveat, and the notes record why it is off.
- Put figures on one basis before comparing them: dollars per year against dollars per year, market value against market value. When two figures can't share a basis (a listed company and a private round), show each with its month and its kind.
- If the only number comes from an interested party, label it with that party's name, or leave it out. Say which in the design reading so the speaker decides.
- Sources go in the speaker notes and in the deck's `SOURCES.md`. Licences for images and data go there too; `npm run assets <name>` keeps the register and writes that part of `SOURCES.md`. Name products in plain text rather than with logos.

### 4. The design reading, then the speaker's veto

The design reading is a short document, one section per slide, that says what the room sees, what moves, and what a click does. It is written in plain words with no code and goes to the speaker before anything is built. Nothing gets built until they say yes.

A good design reading has:

- **Questions with defaults.** "This scene runs by itself for about a minute. (Default: as described.)" The speaker can answer with silence.
- **A source table** for every slide with figures: on-screen text, figure, source and date, and the mark from step 3.
- **Size and risk.** Name the largest piece of work and offer a short probe for it (step 6).
- **A build order,** riskiest scene first.

In this repo the design reading is `6-storyboard.md`. The approved design reading is the build spec. The speaker's earlier messages are input to it; quote them in neither the slides nor the build notes. When the speaker gives a later round of notes, write a new design reading that covers only the slides that change, and get a new yes.

### 5. Words: few, plain and checked

Every on-screen word goes through a humanizer pass before the deck is reviewed (a humanizer skill if your agent has one, or the same rules by hand):

- No "not X but Y" contrasts and no staged closers.
- No labels such as "example" or "illustrative" on screen. A small "Schematic" tag goes on screen only where a viewer could take a drawing for measured data (a chart, map or curve not drawn from data); mark every other schematic in the notes and in `SOURCES.md`.
- Body text at 26px or larger on the 1600×900 canvas. Nothing below 22px, including labels that move.
- A title says what the slide shows. If the speaker will say a sentence, it does not also need to be written under the title (principle 5).

### 6. Key terms as moving diagrams; probe the hardest scene

When the audience needs a term (a transformer, retrieval, an agent), draw it as a small diagram that moves the way the thing works, and keep the definition in the notes.

For the largest scene, build a probe first: a 20-second standalone page that shows only the hard part. The speaker looks at it before the full build. If the look is wrong, little work is lost.

### 7. Build

Build from the approved design reading in its order, with the engine's declarative builds first and custom scenes only where the idea needs one (see `AGENTS.md`). Two engine lessons:

- A hidden slide has no layout, so measure text and positions when the slide plays, not when the deck loads.
- Anything that plays by itself (auto-advance, timed cascades) needs a switch for test runs. The engine turns auto-advance off when a test robot drives the browser; `?auto` and `?noauto` in the address force it on or off.

Run `npm run lint <name>`, `npm run check <name>` and `npm run fonts <name>`, and fix everything they report before asking for review.

### 8. The reviewer's browser gate

The reviewer opens the deck in a real browser at 1600×900 and works through the checklist at the end of this file. The verdict is either PASS or a numbered list of must-fixes, each naming the slide, what the reviewer saw, and the principle or check it breaks. Should-fix notes are listed separately. After fixes, the reviewer walks the whole deck again, because fixes move other things.

### 9. Export and offline test

Export a PDF (`npm run pdf <name>`) and, when the deck will be sent or shown on another machine, a single HTML file with every script, font and image inlined (`npm run share <name>`, which runs the test below itself). Test that file alone: copy it into an empty folder, disconnect the network, open it, and click through every slide. It passes when every slide draws, nothing tries to reach the network, the console has no errors, and the speaker view (S) shows the notes.

## Taste principles

Each is a general rule for any subject and format; the checklist below cites them.

### P1. Show the change happening on screen

If the point is that something changed, let the room watch it change, and keep the words to labels. Hold everything else still (the same subject, the same question, the same frame) so the eye sees exactly what differs at each step, and give each dated step a dated source.

### P2. One continuous scene beats a row of separate blocks

When a story runs through time, keep one world on screen and let time pass through it: states cross-fade, grow and move on, instead of a new picture replacing the old one on each click. A replaced picture loses the room's place and tends to flash on entry.

### P3. Text that moves must stay long enough to read

The speaker is talking, so the room reads in glances. Moving text is 26px or larger, holds for about four seconds, travels with what it labels and comes to rest; small labels pinned to moving things collide and are gone before anyone reads them.

### P4. What you point at should answer the hand

If the speaker will gesture at an object, let it respond to the mouse: dragged, it turns; released, it may coast, then settles back to its rest. A drag never counts as a click, and Esc, the wheel and the arrow keys keep their usual jobs.

### P5. Cut what the speaker will say

A line the speaker says aloud does not also belong on the slide. Subtitles, caveats, dates and counts the speaker reads out go in the notes, and the space they free goes to the picture.

### P6. Use sharp originals over stand-ins

When the slide shows a thing the audience knows, draw it the way its field draws it, from the real data where there is data, at full resolution. A picture that would blur on a projector is redrawn as vector line art with live text.

### P7. A number on screen must survive a question from the room

Show only figures you could defend if someone asked where they came from. Each carries its source, date and basis in the design reading; figures on one scale share a basis; a total found only second-hand stays off; an estimate from an interested party is labelled with its author; values measured differently show their date and kind.

### P8. Motion starts once and never stutters

A scene starts once as the slide lands: it never blinks on entry, never seems to start again after the transition, and a counter never steps backwards. Going back to a slide shows its finished state, and entering it again replays cleanly.

## The reviewer's checklist

Cite these by number in a verdict (for example "Must-fix 2: slide 7, a moving card overlaps the year label; P3, G4").

- **G1. Story.** Each slide has one idea, and the motion says something about that idea. Check the deck against the brief and the approved design reading, slide by slide. (P1, P2)
- **G2. Real keys, real speed.** Walk forward through every build with the arrow key at presenting speed, then all the way back. Then press the arrow keys fast, about 45 presses. No click may be ignored, going back shows finished states, and re-entry replays cleanly. (P8)
- **G3. Self-running scenes.** Watch each one at real speed from the slide before. It starts once, never blinks, and a click skips to the next resting point. (P2, P8)
- **G4. Text.** Measure the rendered size of all visible text, including SVG labels and scaled scenes: 22px is the floor, 26px for body. Check that no text collides with other text or with drawings at any step, including while it moves. Moving text holds for about four seconds. (P3)
- **G5. Words.** The on-screen words have no contrastive negation, no "example" labels, and no line the speaker will say anyway. (P5)
- **G6. Hands.** Draggable objects respond to the mouse, a drag never advances the slide, and Esc, the wheel and the arrow keys still work after a drag. (P4)
- **G7. Facts.** Open `SOURCES.md` and the notes for every figure on screen. Each has a dated source on a stated basis, and interested-party estimates are labelled. Nothing marked not supported appears on screen. (P7)
- **G8. Pictures.** Images are original or properly licensed, with the licence in `SOURCES.md`. Nothing is blurry at 1600×900. Products are named in plain text, with no logos or brand marks. (P6)
- **G9. Console and network.** The page shows no errors or warnings during the whole walk and makes no request outside the deck's own files.
- **G10. Export.** Open the single-file export alone from an empty folder with the network off. Every slide draws, nothing reaches the network, and the speaker view shows the notes. Compare it with the served deck.
