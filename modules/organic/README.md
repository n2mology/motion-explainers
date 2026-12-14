# organic

Living things built in code with three.js (flowers, insects, fruit, tissue) in a breeze, at a close-up grade: light passing through thin tissue, fine hairs, and every unit a little different from the next. A scene shows a wide view; each build step inspects one subject. The subject settles out of the wind, the camera eases in, the subject swaps to its close-up detail, and drag and the wheel turn and zoom it. Going back reverses each step.

Everything is procedural. There are no photographs, no sculpted or scanned models and no downloaded HDR images, so an agent can build a new subject in a session and nothing needs a licence check. `recipe/realism.md` is the method. `showcase/garden/` is the worked example (a coneflower, a bumble bee, a maypop and a milkweed in a garden, on a canvas), and it is the demo for this module.

## Files

| File | What it is |
|---|---|
| `module.js` | The kit (`ORGANIC.*`) and the scene module (`MODULES.organic`). Load it first. |
| `layer.js` | The inspect layer: a plain card for the inspected subject that names it and says who visits whom, from the pairings the scene gives. A partner in the scene is a button to its stop. |
| `look.js` | Light, finish and quality: an environment and sky made in code, the sun as key and back light, shadows, ambient occlusion, depth of field, bloom, tone mapping, grain, and the three quality tiers. |
| `garden.js` | A backdrop: lawn that bends in the wind, a porch, and a bed (round and mulched, or the border below). |
| `border.js` | The garden's planted border: Tennessee perennials in drifts, white-headed and dark purple shrubs, a dark tree wall; all instanced. |
| `coneflower.js` | Purple coneflower, *Echinacea purpurea*. Other subjects can ride on it (`surface`, `mount`). |
| `bumblebee.js` | Common eastern bumble bee worker, *Bombus impatiens*, which works the flower's disc and can fly to a second flower and back (`visit`). |
| `maypop.js` | Maypop (purple passionflower), *Passiflora incarnata*: a length of vine with 3-lobed leaves and one open flower, its corona of crimped, banded filaments built one by one. |
| `milkweed.js` | Common milkweed, *Asclepias syriaca*: a stem of opposite leaves and three umbels of small flowers, each with reflexed lobes and a crown of five hooded horns, instanced. A butterfly can ride its top umbel (`perch`, `mount`). |
| `swallowtail.js` | Zebra swallowtail, *Protographium marcellus*, summer form, which takes nectar on the milkweed's crown: its wing pattern is drawn in code on canvases, the bands read from one museum specimen, the red stripe under the hindwing only; at a flower its forewings beat in bouts while the hindwings stay open, and it makes short flights between flowers. |
| `lizard.js` | Eastern fence lizard, *Sceloporus undulatus*, an adult male basking: one lofted body in three parts (head, trunk, tail) covered in instanced keeled scales, limbs placed by two-bone IK so the feet stay planted, and push-up displays. `perch: { on: 'rail', x }` asks the backdrop for a spot (garden.js offers the porch's top rail). |
| `cat.js` | A domestic cat, a brown mackerel tabby shorthair, resting in a loaf: trunk, head and tail are lofts with their uv in millimetres, furred with shells (the shell's level packed into the uv; a solid skin casts the shadow), with whisker strands, eyes with lids for slow blinks, and ears that turn on their own. `perch: { on: 'nook', x }` asks the backdrop for a spot (garden.js offers the deck at the top of the porch step). |

Load three.js, then the files in that order, then your scene file. This is only the organic part: `showcase/garden/index.html` shows the whole order (GSAP, the engine, these files, your scenes, then `DECK.init`) and how `.stage3d` is sized.

```html
<script src="vendor/three/three.js"></script>
<script src="modules/organic/module.js"></script>
<script src="modules/organic/layer.js"></script>
<script src="modules/organic/look.js"></script>
<script src="modules/organic/garden.js"></script>
<script src="modules/organic/border.js"></script>
<script src="modules/organic/coneflower.js"></script>
<script src="modules/organic/bumblebee.js"></script>
<script src="modules/organic/maypop.js"></script>
<script src="modules/organic/milkweed.js"></script>
<script src="modules/organic/swallowtail.js"></script>
<script src="modules/organic/lizard.js"></script>
<script src="js/scenes.js"></script>
```

## Options

`MODULES.organic(el, opts)` fills `el`; give `el` a size and position (for example `position: absolute; inset: 0`).

| Option | Default | Meaning |
|---|---|---|
| `subjects` | `[]` | `[{ type, id, at: [x, y, z], turn, on, ...the subject's own options }]`. `type` names a subject file (`'coneflower'`, `'bumblebee'`, `'maypop'`, `'milkweed'`, `'swallowtail'`, `'lizard'`, `'cat'`). A subject with `on: '<id>'` rides on that subject (a bee on a flower) and settles with it; `visit: '<id>'` gives it a second subject's `surface` too (the bee flies to the maypop and back), and a stop on either subject inspects both. Units are metres. |
| `backdrop` | none | `{ type: 'garden', bed: [x, z, radius], shrubs: [[x, z, r], ...], porch: true, porchAt: [x, z], porchTurn, grass: 9000, border }`. `border` (with border.js loaded): `{ edge: [a, b, c], front, density, trees, clear: [[x, z, r], ...] }` or `false`; `clear` keeps tall plants off the subject and its close-up cameras. |
| `views.wide` | `{ target: [0, 0.4, 0], dist: 2.2, az: 0, el: 0.25, fov: 30 }` | The arrival view. A view is a target, a distance, an azimuth and elevation in radians, and a field of view in degrees. |
| `stops` | `[]` | `[{ subject: id, view, seconds, ease, card }]`, one build step each. A view's `target` may be a subject id: the camera then follows that subject (a subject may steer this: the bee's camera pulls back and glides while it flies between flowers). `card: 'right'` puts that stop's inspect card bottom right, for a subject whose lower part sits where the card usually goes. |
| `wind` | `{ dir: [1, 0.35], strength: 0.07, gust: 0.8, speed: 1 }` | The shared breeze. `strength` is the lean of a tip per metre of height. |
| `pace` | `{ seconds: 3.2, ease: 'power2.inOut' }` | The ease into an inspected subject. A fast camera move can make a room queasy, so try it on a projector. |
| `light` | see `look.js` | `{ sun: { az, el, color, intensity }, fill, fillIntensity, envIntensity, backScale, sky, horizon, ground, exposure, tone: 'agx' \| 'neutral', aperture, bloom: { strength, threshold }, ao: { radius, strength }, grain, vignette, backgroundBlur }`. Keep the sun low and behind the subject so thin tissue glows. |
| `quality` | `'auto'` | `'low'`, `'mid'` or `'high'`. Auto runs a short measurement at load. `?q=low\|mid\|high` in the address forces a tier. |
| `printTime` | `6` | The breeze time in seconds that a print or PDF freezes at, so every export shows the same pose. |
| `seed` | `1` | Every random choice follows it, so a scene looks the same each time it opens. |
| `from` | `0` | The scene step the module's arrival uses. |
| `inspect` | none | The inspect layer (load `layer.js`): `{ about: { <key>: { name, latin, line } }, links: [{ flower: <key>, visitor: <key>, line }] }`. A key is a subject id or a partner that isn't in the scene (butterflies). Each stop's card shows its subject's name and line, then "Visited by" or "Visits" with one row per link. Give only sourced pairings: the layer never infers a link. |

## Steps

| Step | What happens |
|---|---|
| `from` | The scene fades in at the wide view, in the breeze. |
| `from + k + 1` | Stop k: its subject (and any rider) settles, the camera eases in, the close-up detail swaps in, and drag and wheel come on. |

In print and PDF export the module shows the last stop, still.

## Usage

```js
DECK.anim('garden', (sec) => {
  const m = MODULES.organic(sec.querySelector('.stage3d'), {
    subjects: [{ type: 'coneflower', id: 'flower', at: [0, 0, 0] }, { type: 'bumblebee', id: 'bee', on: 'flower' }],
    stops: [{ subject: 'flower', view: { target: 'flower', dist: 0.2, az: 0.55, el: 0.42, fov: 30 } },
      { subject: 'bee', view: { target: 'bee', dist: 0.045, az: 0.9, el: 0.5, fov: 30 } }],
    backdrop: { type: 'garden', bed: [0, 0, 0.5] },
    views: { wide: { target: [0, 0.4, 0], dist: 1.35, az: 0.35, el: 0.08, fov: 34 } },
  });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  b.ambient = m.ambient;
  return b;
});
```

## Writing a subject

A subject file adds `ORGANIC.subjects.<type> = function (ctx, opts)` and returns:

| Field | What it does |
|---|---|
| `group` | A `THREE.Group` holding the subject. The module places it at `at`. |
| `update(state)` | Called every frame with `{ t, wind, cam, inspected }`. Bend with `state.wind` and the subject's `ctx.windWeight` (it eases to 0 when inspected). |
| `setDetail(f, tierSpec)` | `f` runs from 0 (in the breeze) to 1 (inspected and settled). Show more units and strands as it rises, for example `ORGANIC.showFraction(mesh, f * tierSpec.hair)`. |
| `focus` | `{ center() -> Vector3 (world), radius }`, what the camera looks at. |
| `mount(rider)`, `surface(r, a)` | Optional, for a host: `mount` adds a rider's group to the host and sets `rider.host` (the coneflower gives `{ surface, head }`), and `surface` gives a rider `{ p, n }` on the host for a ring r (0..1) and angle a. The maypop offers `surface` (and `head`) for a visitor without `mount`: a point on its corona, r 0..1 over 16 mm. The milkweed gives `{ perch, head }` instead: `perch(r, a)` is a point and normal on its top umbel's flowers, r 0 at the top. A rider reads `this.host` in its `update`. |

Build it from the kit: a unit (`ORGANIC.units.blade`, `tube`, `lathe` or `strand`), placed many times with `ORGANIC.instanced` (each instance with its own size, `spin`, colour and seed; it marks the material as instanced, so each unit gets its own seed) on points from `ORGANIC.phyllotaxis` or `ORGANIC.scatter`, dressed with `ORGANIC.material(preset, opts, ctx)` and furred with `ORGANIC.strands`. The material presets are `petal`, `velvet`, `wet`, `waxy`, `sac`, `chitin`, `film`, `hair`, `stem` and `matte`. Each takes `trans` (light through the tissue), `wind` and `hooks` (short GLSL for colour, roughness and bumps; a colour hook may set `orgThick`, how much light passes, about 0.2 thick to 1.8 thin). A mesh that bends in the wind and casts a shadow needs `ORGANIC.windDepth(mesh, mat)`, which gives it a shadow that bends the same way; without it the shadow stays still. The comments at the top of each function in `module.js` list its knobs.

Put a new subject file in `modules/organic/<type>.js` and add a `<script>` line for it after `bumblebee.js`. Don't write it into a showcase's or template's own `modules/` folder: the tools copy `modules/` over those on every run. A project of yours gets its copy of `modules/organic/` the first time a tool runs on it, and keeps that copy: copy a new subject file into `<project>/modules/organic/` yourself.

Follow the anatomy sources, never the look of a photo. A part no source describes (a vein pattern, a tint) is left out or kept plain, and the subject's file says so.

## Quality tiers

| Tier | Pixel ratio | Shadows | AO, depth of field | Hair |
|---|---|---|---|---|
| `low` | 0.75 | 1024 | off | 35% |
| `mid` | 1 | 2048 | on | 70% |
| `high` | 1.5 | 4096 | on | all |

On `low` there is no transmission pass: thin tissue reads through the cheaper translucency instead. Depending on the machine and the Chrome version, headless Chrome may draw in software, and then the measurement picks `low`. The tools ask for the graphics card for any project that loads three.js, and `npm run shot` prints the renderer it got. Judge the look on a GPU render.
