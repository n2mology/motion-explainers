# Realism: a living thing at close-up grade, in code

This is how to take a plant, insect or other organic subject from nothing to a close-up that reads as real, with `modules/organic/` and three.js. Everything is built in code, so there are no models to sculpt, no textures to bake and nothing to licence. `showcase/garden/` (a coneflower, a bumble bee and a maypop) is the worked example, and `modules/organic/README.md` lists every option.

Judge realism by three qualities, not by likeness to a photo:

1. **Light through tissue.** Thin parts (petals, wings, leaf edges, hairs) glow when the light is behind them.
2. **Fine hairs.** Pile, fuzz and bristles break the outline and catch the light.
3. **Unit-to-unit variation.** No two florets, petals, scales or hairs are the same size, angle or colour.

## 0. Sources first

Write down the anatomy with a source and the date you checked it before you model anything: counts, sizes, colours by region, and what each part is shaped like. Put it in the subject file's header comment and the project's `SOURCES.md`.

- Model only what a source describes. Leave out a part no source on your list mentions (a vein pattern, a tint), or keep it plain, and say so in the file.
- Use reference photos to check your work, never to copy. They stay in `<project>/_refs/`, which git ignores.

## 1. Form: one unit, many times

Model one unit in code: a floret, a petal, a scale, a hair. Then place it many times on a carrier surface.

| Step | Kit | Knobs, and what they do |
|---|---|---|
| Make the unit | `ORGANIC.units.blade` (petals, leaves, bracts, wings), `lathe` (florets, bodies, pollen), `tube` (stems, legs), `strand` (hairs) | `width(u)` sets the outline, as a fraction of the length. `bend(u)` makes it droop or recurve, `cup(v, u)` curls it sideways, `twist(u)` turns it along its length, `tip(v)` notches the end. A lathe's `bulge(v, a)` breaks its symmetry. |
| Place it | `phyllotaxis` (disc florets, seeds, scales in spirals), `scatter` (hairs on any mesh, area-weighted) | `phyllotaxis` turns `height(r)` into a dome or cone. `scatter(geo, n, rnd, keep)`: `keep(pt)` returns the chance (0-1) that a point stays, which thins them by region. |
| Vary it | `ORGANIC.instanced(geo, mat, items)` | Each item has its own position `p`, normal `n`, `spin` about it, `tilt`, scale `s` (vary 10-30%), colour `c` and `seed`. `instanced` marks the material, so every unit gets its own seed. A dozen different seeds read as natural; one shape copied reads as plastic. |
| Give it depth | A second instanced layer inside or under the first (an ovary seen through a floret, buds inside the open ring) | Make the inner layer darker and smaller. |
| Merge different parts | `ORGANIC.merge(geos, seeds)` | Each petal its own shape, drawn as one mesh, with a seed per part for its colour. |

Give each subject two detail levels. In the breeze it shows about 30% of its units and hairs; inspected and settled, it shows all of them (`setDetail(f)` with `showFraction`). To make one unit stand out in the close-up, let the units around it fall out of focus or dim them. You may also clear whole units away, as a cutaway or where a real subject has lost them (seeds already blown off a head), and say in SOURCES.md and the speaker notes what was cleared. Never thin the parts a unit keeps: a neighbour drawn with a few of the hairs your sources give reads as a different thing.

## 2. Material

Pick a preset with `ORGANIC.material(preset, opts, ctx)`, then turn these knobs:

| Knob | Turn it up | Turn it down |
|---|---|---|
| `trans: { scale, power, ambient, color }` | Thin tissue glows from behind: petals, wing edges, leaf rims. `scale` is the glow looking toward the sun, `ambient` a softer glow that passes only while the sun is behind that side. Keep both low (a petal uses about `scale: 1.2, ambient: 0.05`): too much flattens the petal into one even colour. Set `orgThick` in `hooks.color` (about 0.2 thick, 1.8 thin) so it glows most at thin edges and tips. | Thick or dry parts: chaff, cuticle, bark. |
| `sheen` with `sheenColor` | A velvet rim light on petals and fuzz. Always give a `sheenColor` close to the base colour (the kit uses the base colour when you leave it out). | Gloss. |
| `specularIntensity` (0-1) | Wet and waxy surfaces. | Petals and velvet: around 0.3. Full specular on a petal is what makes it look like plastic. |
| `roughness`, `hooks.rough` | Matte, dusty. A little noise in roughness (±0.1) stops a surface looking moulded. | Glossy cuticle, eyes, wet fruit. |
| `clearcoat` | A hard glossy shell over colour: beetles, eyes, berries. | |
| `hooks.color` | Colour along the unit (`vUv0.x`) and across it (`vUv0.y`), per instance (`vSeed`): deeper at the base, paler at the tip, a slight hue shift per unit. | |
| `hooks.normal` with `orgBump` | Fine relief: a rough leaf, granular pollen, eye facets. Keep it to the scale of the real structure. | |

For hairs, use `ORGANIC.strands(points, { length, width, lean, comb, color })`. Hair has to be thin enough to be about two pixels wide in the close-up, and colour it by region with `color(pt)`. `lean` sets how flat it lies and `comb` sets the direction.

## 3. Light

`look.js` makes the light. Everything in it comes from code, with no downloaded images.

- **Sun low and behind the subject** (`light.sun.el` about 0.3-0.5, its azimuth roughly opposite the camera). This is what makes thin tissue glow. With the sun behind the camera the same petal looks like card.
- **Fill** (`light.fill`, `fillIntensity`, default 0.35) keeps the shadow side coloured. Keep it soft and a little cool. `envIntensity` (0.9) sets how much the sky lights everything; `backScale` (0.55) sets how strong the backlight through tissue is, as a share of the sun.
- **The sky and the horizon** (`light.sky`, `horizon`, `ground`) colour every reflection. A pale horizon reads as haze. A dark tree line on the horizon gives leaves and petals their darker edge reflections.
- **Contact shade.** Anything standing on the ground needs darker ground under it, or it floats. Shadows alone won't do it when the sun is behind.

## 4. Finish

| Knob | What it does | Typical |
|---|---|---|
| `aperture` | Depth of field: the macro look. Too much and the subject goes soft too. | Default; lower it for a wide view |
| `ao: { radius, strength }` | Darkens crevices between units (the base of florets, between hairs). | Radius about a unit's width |
| `bloom: { strength, threshold }` | A glow on backlit edges and highlights. Keep it subtle. | Threshold 1.4 |
| `tone` | `'agx'` keeps saturated petals from clipping, and is the default. | |
| `grain`, `vignette` | A camera feel. A little goes a long way. | 0.012, 0.35 |

The quality tier (`?q=low|mid|high`, or measured at load) scales the pixel ratio, shadow size, AO, depth of field and hair count, so a laptop on a projector stays smooth.

## 5. The check loop

1. Shoot on the GPU: `npm run shot <project> 1:2`. A project that loads three.js is shot on the graphics card, and so are its `check`, `fonts`, `share` and `pdf` runs (in software a 3D scene's first frame can take longer than the tools wait). The shot prints the WebGL renderer it got. If that line says software (SwiftShader, llvmpipe), the shot is fine for catching errors but not for judging the look. Under WSL the graphics card needs a WSLg terminal (Windows 11, or Windows 10 with WSLg).
2. Put the shots beside your references: `npm run compare <project>` (add `-- --width 640` for a smaller sheet) writes one labelled sheet to `<project>/_compare/` (git ignores it).
3. Look at one sheet per round and name what's wrong in plain words ("the shrubs float", "the florets read grey-blue", "the petals look plastic"). Fix the biggest problem first and shoot again.
4. Stop when the three qualities hold at the inspected view. Then a reviewer (the critic, or the person) judges it on those qualities and not on likeness.

Common faults and their fixes:

| Looks like | Usually | Fix |
|---|---|---|
| Plastic | Full specular, one shape copied, no hairs | `specularIntensity` 0.3, rougher, vary every unit, add strands |
| Floating | No contact shade, an untextured underside | Darken the ground under it, cover the underside with units |
| Grey or blue | Desaturated colours under a cool fill and a blue sky, sheen without a colour | Warmer, more saturated base colours, a `sheenColor` |
| Toy pegs | Every unit the same size, colour and cap | Vary size, colour and presence (only some florets carry pollen) |
| Hazy | A pale horizon, a broad sun glow, a blurred background | A darker horizon with a tree line, a tighter sun glow, `backgroundBlur` near 0.06 |

## Inspiration

The bar was set by the raspberry at <https://raspberry.luruke.com>, studied for technique only. No code or assets from it are used. That page bakes its light transport and sculpts its meshes offline. This recipe stays procedural and real-time so an agent can reproduce it in one session.
