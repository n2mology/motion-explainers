# Modules

A module is a ready-made moving picture that a scene drops in: a brain that assembles itself, a trend curve with dated cards, a protein you can turn. `INDEX.md` lists them. Each lives in its own folder:

| File | What it is |
|---|---|
| `module.js` | The code. Plain multi-line JavaScript; `npm run lint modules` checks it. |
| `README.md` | Its inputs, with defaults, and a scene that uses it. |
| `demo.html` | Opens straight from disk and plays the module on its own: click or → for the next step, ← to go back. `organic` has none: its demo is the showcase `showcase/garden/`. |

`npm run new` and the other tools copy every module's folder, except its `demo.html`, into `<project>/modules/<name>/`; a module can have more than one script (`organic` has a file per subject). A project keeps the copy it has; a module the starter adds later is copied in the next time a tool runs.

## Using one in a scene

Load the module after the engine, and before your own scene file:

```html
<script src="modules/trend-curve/module.js"></script>
<script src="js/scenes.js"></script>
```

Then, in `js/scenes.js`:

```js
DECK.anim('growth', (sec) => {
  const m = MODULES['trend-curve'](sec.querySelector('.trend'), { points: [/* ... */], from: 1 });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');   // the time each build step needs
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## What a module returns

`MODULES.<name>(el, options)` draws into `el` (an element the scene owns) and returns what the table below lists. The global is named after the module's folder, so a name with a hyphen is called with brackets: `MODULES['year-rail']`, `MODULES['node-field']`, `MODULES['trend-curve']`, `MODULES['race-bars']`.

| Field | What it is |
|---|---|
| `root` | The element it made inside `el` (an `<svg>` or a `<canvas>`). |
| `last` | The last build step it uses. Its steps run from `options.from` (default 0) to `last`. |
| `min` | Seconds each step needs, indexed by the scene's step (`''` for a step it leaves alone). |
| `play(tl, at)` | Adds its tweens to the scene's timeline. `at(k)` gives `{ t, d }`: when step k starts and how long it has. |
| `ambient` | Optional: a paused GSAP timeline that loops while the scene is on screen. |

## Rules every module keeps

- **The timeline is the only state.** Anything that changes over the build is driven by tweens on `tl`, usually one clock tween with an `onUpdate` that redraws: `tl.fromTo(clock, { t: 0 }, { t: 1, onUpdate: draw }, at(k).t)`. Then a seek, a replay, or a jump back from the next slide always shows the right picture.
- **No timers.** No `setTimeout`, `setInterval` or free-running `requestAnimationFrame` loops; looping motion goes in `ambient`, which the engine starts on entry and stops on leave.
- **Looping motion never tweens `opacity`** on something a build reveals later; loop a transform, `strokeOpacity` or a radius.
- **Print.** When `DECK.PRINT` is true the engine shows each scene finished and runs no ambient; a module that draws with WebGL renders one still for print.
- **Hands.** A module that can be dragged uses `DECK.drag`, so a drag never counts as a click.
- **Sizes.** Text it draws is 22px or larger on the 1600×900 stage. Colours and fonts are options, with defaults that read on a dark background.
- **Its own names.** Class names, ids and globals are prefixed with the module's name, so two modules (or two copies of one) on a slide don't collide.
- **No files from the internet.** A module that needs data (a protein file, a point set) takes it as an option or reads it from the project folder.

## Adding a module

Make `modules/<name>/` with the three files, add one line to `INDEX.md`, and check it with `npm run lint modules` and its demo. Don't edit `engine/core.js`.
