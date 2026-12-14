# Dimensional: Cubed

## The look
A toy diorama built from cubes: a small floating island of grass and layered earth, seen from above at a fixed orthographic angle and lit like a tabletop miniature under a warm lamp. Everything is voxels, and things arrive by raining down and clicking into place: handmade, cheerful, tangible.

**Use it for** how-things-are-built stories, systems with parts or zones, growth over time, onboarding, education, and audiences who enjoy a playful construction metaphor. **Avoid it for** sombre or clinical topics, precise engineering data, dense tables, photographic subjects, and anything that needs fine curves or more than about five chart values.

## Palette
| Role | Hex |
|---|---|
| Backdrop sweep (top → 60% → bottom) | `#ffe6c9` → `#fbd6b8` → `#f2c3a6`, centre glow `rgba(255,248,236,.85)` |
| Grass caps, mottled | `#9fcb55`, `#b9d65e` |
| Earth: top layers / deeper | `#d08a4f`, `#c27c4a` / `#a9653e`, `#8d5a44` |
| Foliage: green / autumn | `#6fb04a` `#86c35a` `#5f9f42` / `#ffad3b` `#ff9a2e` `#ffc14d` |
| Water, stone | `#5ec7dc`, `#b8afa6` |
| Tag plates and lettering | cream `#fff4e2` with brown `#74432d`; dark plates slate `#5b5468` or ink `#2b2d42` |
| **Accent, one thing per scene** | orange `#ff8a3d`: the hero column, the key number tag |
| Data layers | sky blues `#7fc8e8` / `#9fd8f0`, alternating per layer |
| Emissive and status | cyan `#7ff9ff` glows; red `#ff5a4f` wrong, mint `#3ccf9a` right |
| Shading tints | shadow toward violet `rgb(96,84,150)`, creases toward `rgb(80,60,110)`, ground shadow `rgb(150,80,70)` at 27%, vignette `rgba(120,60,40,.18)` |

## Typography
- **Pixel lettering** (titles, big numbers): render the string in `700 11px Tahoma, Verdana, sans-serif` on a tiny canvas, keep pixels with alpha > 110, and draw each as an extruded block: 6–7 px per pixel for a hook title, 3.6 px once docked as a header. Rows shade from brown at the top to orange at the bottom.
- **Tags:** `700 28px Consolas, "Lucida Console", monospace`, uppercase, on cream blocks. Key numbers: `700 54–60px Consolas`, white on an orange block.
- **Takeaway:** `700 44px "Berlin Sans FB", "Segoe UI", Arial` on a wide block tag, bottom centre.
- Minimums at 1280×720: tags 28 px, any readable line 22 px, key numbers 54 px, pixel lettering 3.5 px per pixel.

## Texture and finishing
- **Three-tone faces (essential):** top 1.0 with a warm tint, front 0.8, side 0.64 with a cool tint. This fixed ratio is what makes cubes read as solid.
- **Vertex ambient occlusion (essential):** each face corner counts its 0–3 touching neighbours, 13% darker per count, interpolated over 4×4 sub-quads and tinted violet. Creases and the feet of objects go soft.
- **Ray-marched shadows:** top faces march 44 half-steps toward a high back-left light; if blocked they drop to 70% plus 18% violet, giving crisp blocky cast shadows.
- **Ground shadow (essential):** an ellipse blurred about 24 px, far below the island, at 27%. Voxels under the grass darken toward `rgb(70,50,70)` with depth, so the island floats.
- **Emissive voxels** draw flat and bloom additively (radius 1.3 voxels, 50%).
- **Finishing:** warm vignette at 0.18, then fixed-seed grain (9,000 light specks at 6%) identical in every frame. A 0.6 px same-colour stroke closes face seams.

## Shape language and layout
- **Everything on the integer voxel grid.** No curves (stair-step them), no rounded corners, no rotating single blocks.
- **Camera:** orthographic, 30° elevation, yaw 0.48–0.7 rad; about 9 px per voxel for a wide shot, 21–24 px for a close-up.
- **Components:** the island (grass cap, two earth layers, rock tapering beneath); trees as a trunk under a noisy voxel ball; **block tags** (sides at 62% and 78%, depth 4–8 px, soft cast shadow, 2 px white top-left highlight); **cube-chain arrows** (0.55-voxel cubes along a lifted arc, end cube 0.9); **pixel-art icons** (5×5 inside a 7×7 voxel plate); red **bracket corners** (22×6 px bars) closing in on a problem.
- **Layout:** one long island the camera trucks along, one zone per idea, kept in the middle 70% of the frame. The title sits top left on a cream plate with a 5 px offset shadow `#b89a80`.

## Motion grammar
- **Enter:** voxels **rain down**, each dropping 7 voxels over 0.32 s (cubic ease-out). Stagger bottom layer first (about 0.15 s per layer) plus up to 0.35 s of per-voxel jitter. Falling voxels draw flat and occlude nothing.
- **Title:** pixel lettering builds left to right in 18 column steps over 0.75 s, then shrinks to the top-left header over 1 s (ease-in-out).
- **Transition:** the camera trucks to the next zone in 0.9–1.2 s (ease-in-out) and holds 1.7–3 s while it builds. The island bobs ±3 px (`sin(1.4t)`).
- **Emphasis:** tags pop with a back ease over 0.3 s. Counters and chains move in **steps** (`floor(v·n)/n`), one cube at a time. The key number swells 20% over 0.35 s while 12 square blocks burst outward (radius 40 → 100 px, 0.8 s). Wrong states flash at 6 Hz.
- **Exit:** tags scale out (0.3 s); finished zones stay, the camera just leaves.
- **Never moves:** landed ground, the light, the camera elevation. No fades on voxels, no smooth spins, no squash and stretch.

## Data and diagrams
- **Bars:** 2×2-voxel columns on a cream slab, stacked a layer at a time (0.035 s per layer, 0.2 s between columns), layers alternating the two blues; the column that matters is solid orange. Heights are whole voxels: round honestly.
- **Key number:** an orange block tag riding the top of the growing column, ticking up in steps.
- **Process:** each step is a zone; cube chains carry the flow between zones, with a red chain for feedback. Verdicts are 5×5 voxel icons: a mint tick, a red cross.
- **Labels:** block tags float above what they name; no legends.
- **Keep words low:** one zone = one idea. Tags are 1–3 words, at most three on screen; one takeaway of six words or fewer. The rest goes into speaker notes.

## Do / don't
- **Do** build everything from cubes, keep the three-tone light and crease occlusion, let one orange thing carry each scene, and make each change visibly *land*.
- **Don't** add smooth gradients on objects, outlines, perspective distortion, bevelled blocks or glossy reflections.
- **Don't** imitate a famous block-building game or voxel editor: no recognisable grass-block textures, characters, item icons, logo lettering or interface. Evoke the genre with your own props.
- **Don't** use the clichés: pickaxes, blocky mascots with faces, "loading chunks" jokes, or a slide of floating text tags.

## Apply to my topic
"Build **<topic>** as a motion deck in the Dimensional: Cubed style (`styles/dimensional/cubed.md`). Storyboard first: one island zone per idea, naming what rains down and lands in each beat and the single thing that is orange."
