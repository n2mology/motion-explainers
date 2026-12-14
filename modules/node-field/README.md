# node-field

A background of points joined by faint links that drift slowly while the scene is on screen.

## Options

| Option | Default | Meaning |
|---|---|---|
| `density` | `0.8` | Points per 10,000 px² (about 115 on the full stage). |
| `linkDistance` | `150` | Two points closer than this (px) are linked; the link fades as they move apart. |
| `linkAlpha` | `0.35` | Opacity of the shortest links. |
| `drift` | `28` | How far a point wanders from its home (px). |
| `speed` | `1` | Drift speed. One loop of the drift lasts `40 / speed` seconds and has no seam. |
| `nodeRadius` | `3.5` | Point radius (px). Accent points are a little larger and pulse. |
| `color` | `#8b98b0` | Colour of points and links. |
| `accent` | `#ffd36b` | Colour of the accent points (and of links between two accent points). |
| `accentShare` | `0.1` | Share of points drawn in the accent colour. |
| `glow` | `accent` | Colour of lit points, lit links and strikes (see Lighting it up). |
| `seed` | `1` | Seed for the layout. The same seed always gives the same field. |
| `fadeIn` | `true` | Fade the field in on its arrival step. With `false` it is there from the start and uses no step. |
| `width`, `height` | `1600`, `900` | Size of the field in stage px. |
| `from` | `0` | The scene step the field fades in on. |

## Steps

- `from`: the field fades in (when `fadeIn` is on).
- Ambient: the points drift and the links come and go with their distance. Only the drift clock loops; the
  fade-in belongs to the build, so the loop never changes it.

## Lighting it up

Besides the fields in `modules/README.md`, the module returns:

- `fx`: `{ light, burst }`, both 0 to 1, for the scene to tween on its own timeline. `light` lights every point
  and link in the glow colour; `burst` throws the field outward from the centre as it fades. Pass `onUpdate: m.draw`
  so a seek or a still shows the right picture.
- `strike(i, len)`: lights point `i` and runs a bolt along `len` links from it; it fades within about two
  seconds. With `len` 0 it lights the point and its neighbours only (a twinkle). Strikes are ambient motion: call
  them from the scene's ambient, which reads the module's drift clock, never from the build.
- `draw()`: redraws now. `count`: how many points there are.

To run your own ambient beside the drift, nest the module's: `const amb = gsap.timeline({ paused: true });
amb.add(m.ambient.paused(false), 0);` then add your own loop to `amb` and set `b.ambient = amb`.

## Usage

```js
DECK.anim('intro', (sec) => {
  const m = MODULES['node-field'](sec.querySelector('.bg'), { density: 0.6, linkDistance: 170, seed: 4 });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## Notes

- It is a background. The `<canvas>` is put first in `el`, absolutely positioned at its top left, with
  `pointer-events: none`. Give `el` the full stage, and position the content that sits over it (any `position`
  other than `static`), so it paints on top.
- Positions come from a seeded random generator and the drift clock, never from `Math.random`. A still
  (`?still`) and print show the clock at 0, so they are the same picture every time.
