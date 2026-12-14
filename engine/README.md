# Engine

`core.js` runs the builds; a host runs one format. A page loads GSAP, `core.js`, one host (for a deck, `deck.js` after Reveal.js; for a canvas, `canvas.js`; for a guide, `guide.js` after GSAP's ScrollTrigger), then its own scene files, and calls `DECK.init()`.

The core never names a format. To add one, write a host file here and a template in `templates/`; don't edit `core.js`.

## For scenes

| Call | What it does |
|---|---|
| `DECK.anim(name, fn)` | Registers a custom scene for elements with `data-anim="name"`. `fn(scene)` returns `{ tl, steps, ambient? }`. |
| `DECK.auto(scene, extraSteps)` | Makes the timeline from the scene's `data-*` builds, with labels `s0..sN`. |
| `DECK.at(tl, k)` | `{ t, d }`: when build step k starts and how long it has. Add custom tweens there. |
| `DECK.onEnter(scene, fn)` / `DECK.onLeave(scene, fn)` | Runs `fn(scene)` when the scene comes on screen or leaves it. |
| `DECK.isActive(scene)`, `DECK.current()` | Whether the scene is on screen; the scene that is. |
| `DECK.next()` | Advances one step, as a click would. |
| `DECK.clock(scene)` | Seconds since the scene was entered. It restarts at 0 on every entry, so ambient code that uses it starts clean. |
| `DECK.drag(el, { onStart, onMove(dx, dy), onEnd(vx, vy), inertia, friction })` | Dragging that starts after 6 px, in stage pixels, with an optional throw. The click that ends a drag is swallowed. |
| `DECK.PRINT` | True when the page is printing or exporting to PDF: show finished states and don't loop. |
| `DECK.onPrint`, `DECK.onRestore` | Optional hooks: draw print stills; re-sync after a shared-stage restore. |
| `DECK.svgEl(tag, attrs, parent)`, `DECK.cssVar(name)` | Small helpers. |
| `DECK.strokeLength(el)`, `DECK.pointAt(el, len)` | A shape's length and a point along it. Use these, not `getTotalLength` and `getPointAtLength`: some Chrome versions throw on a shape on a hidden slide. |

Attributes on a scene element: `data-anim`, `data-min="1.5,1"` (minimum seconds per step), `data-auto="s"` (play the next build by itself `s` seconds after the current one finishes; off after the presenter steps back, under test robots and with `?noauto`; `?auto` forces it on), and `data-noclick` (a click doesn't advance; keys still do). The build attributes are listed at the top of `core.js`.

## For hosts

A host calls `DECK.useHost({ sceneSelector, current(), next(), scale() })`, then `DECK.core.prepare()` (returns a map of scene to `{ tl, steps }`), `DECK.core.snapshotAll()`, and reports navigation with `DECK.core.enter(scene, k, back)`, `DECK.core.step(scene, k)` and `DECK.core.leave(scene)`. A host that drives time from something continuous, as the guide does from the scroll position, calls `DECK.core.seek(scene, t, dur, k)` instead of `step`: it puts the timeline at time `t`, easing there over `dur` seconds (0 = at once), with `k` the build step now reached. `back` is true when the scene is entered from the one after it: it then shows step k finished instead of replaying its arrival. In print it calls `DECK.core.printAll()`. When ready it sets `window.__DECK_READY = true` for the tools.

A host also sets `DECK.tools`, which the tools (check, shot, share, fonts) use instead of naming a format: `where()` returns `{ scene, step }` (scenes count from 1, step 0 is the arrival), `goto(scene, step)`, `total()`, `scale()` (screen px per stage px), `reserved()` (screen rectangles text must stay clear of, such as the slide number) `input` (`'keys'`: one build per ArrowRight press) and `notesWindow` (true when S opens a speaker view, which `share` then tests). A host whose page scrolls also gives `view()`, the window's rectangle: `check` treats it as a box that clips, so text scrolled out of the window isn't read and a line the window edge cuts through fails. A host that moves a camera gives `busy()`, true until it has landed: the tools wait for it before they look.

## The guide host

`guide.js` runs a page of `<section>`s inside `.guide`. Each section holds a `.figure` that stays in view and a `.steps` column with one `.stop` of text per build step, the first stop being the arrival. Where a stop's text sits at `--stop-anchor` (a fraction of the window height, set in the template's CSS), the scene's timeline rests on that step's label; between two stops the scroll position scrubs the time from one label to the next, and a section's arrival plays while it scrolls in. A plain build section gets as many steps as it has stops; a custom scene must make one label per stop, and the page reports a mismatch in the console. Keys jump between stops at about the pace of the builds, and a press during a jump is never lost. In print each section is one page with every build finished. Links and the tools use the deck's addresses: `#/2` is the third section's arrival, `#/2/0/1` its second build.

## The canvas host

`canvas.js` runs one large stage of frames inside `.canvas-view > .canvas`. Each `<section>` is a frame: a 1600×900 region placed at `data-x`, `data-y` (its top-left on the stage, in px) and drawn `data-scale` times its size (default 1; `0.2` is a detail the camera zooms into). Frames play in page order, wherever they sit. A click or ArrowRight plays the current frame's next build; after its last build the camera flies to the next frame, zooming out on the way when the two don't share the screen, and the frame's arrival plays as it lands. Frames before the current one rest finished and frames after it rest at their start, as the guide's sections do. Drag pans and the wheel zooms; the next press brings the camera back to the frame. Esc (or O) shows the whole map, where a click on a frame enters it. An element given to `DECK.drag` (a 3D view that turns) keeps its own drag and wheel while its frame is the current one; mark any other element with its own pointer use `data-own-pointer`. In print each frame is one page with every build finished. Links and the tools use the deck's addresses: `#/2` is the third frame's arrival, `#/2/0/1` its second build.
