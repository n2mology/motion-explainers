# brain

A cloud of points flies in from across the stage and assembles into a turning 3D brain, wired to its nearest neighbours; then the links light up and small signals run along them.

It draws on one 2D canvas with its own perspective, so it needs no WebGL. The default shape is generated in code (two folded hemispheres, a smaller lobe at the back, a short stem), not traced from a picture. Give `points` to assemble any other shape.

## Options

| Option | Default | Meaning |
|---|---|---|
| `from` | `0` | The scene step at which the points fly in. Before it, nothing shows. |
| `points` | a brain | Your own shape: an array of `[x, y, z]`, any scale. It is centred and fitted to `size`. |
| `count` | `900` | How many points the default brain has. |
| `seed` | `5` | Seed for the default shape, the scatter and the signals. The same seed draws the same picture. |
| `center` | `[800, 450]` | Where the shape sits on the 1600×900 stage, in px. |
| `size` | `800` | The shape fits a circle this wide (px) while it turns. |
| `links` | `2` | Each point links to this many nearest neighbours (very long links are skipped). `0` draws points only. |
| `color` | `'#e8c48a'` | Point colour. |
| `link` | `'#c9a77a'` | Link colour. |
| `glow` | `'#ffd36b'` | Colour of the light wave and the signals. |
| `dot` | `2.4` | Point radius in px. |
| `assemble` | `2.6` | Seconds for the points to fly in. |
| `settle` | `1` | Seconds after they land for the links to fade up. |
| `light` | `true` | Add a second step that lights the links. With `false`, the links come up fully as the shape settles and signals start then. |
| `lightTime` | `1.6` | Seconds for the light step. |
| `period` | `32` | Seconds per turn of the ambient loop. |
| `spin` | `true` | Turn the shape in the ambient loop. |
| `turn` | `-0.5` | Resting angle about the vertical axis, in radians. |
| `tilt` | `0.18` | Tilt towards the viewer, in radians. |
| `signals` | `3` | Signals per second in the ambient loop. `0` turns them off. |
| `formed` | `false` | Start assembled, settled and lit, with no build steps: for a slide that carries on a brain from the slide before. |
| `continuous` | `false` | The turn and the signals follow the wall clock instead of the ambient loop, so two brains with the same options show the same pose at the same moment. |

## Steps

| Step | What it does |
|---|---|
| `from` | The points fly in from a scattered cloud, swirl into the shape, and land. The links fade up to a dim level. |
| `from + 1` | Only with `light: true`. A wave of light sweeps across the shape and the links brighten. |

While the scene is on screen the ambient loop turns the shape, breathes it slightly, pulses the links and sends signals along them (after the light step, or after the settle with `light: false`).

## Usage

The scene element needs `position: relative` (or absolute); the canvas covers it at 1600×900.

```html
<div class="brain-box" style="position: absolute; inset: 0"></div>
```

```js
DECK.anim('mind', (sec) => {
  const m = MODULES.brain(sec.querySelector('.brain-box'), { center: [1100, 450], size: 640 });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## A brain across two slides

Give both slides a brain with the same options and `continuous: true`; the second one also gets `formed: true`. The first slide builds it, the second opens with it already in place, and because both turn with the wall clock there is no jump at the slide change.

## Notes

- Print: when `DECK.PRINT` is true it draws the finished, lit shape at its resting angle, with no motion. The canvas prints as it is.
- Any step can be opened directly (`?step=k`) or reached by going back; the picture comes from the timeline, and the ambient loop only adds the turn, the breath and the signals.
- Linking is all-pairs, so a few thousand points is a sensible limit.
- It is not draggable.
