# Bold Type: Pattern Truchet

## The look
A bold two-ink screen print of a multi-scale Truchet maze: winged quarter-circle tiles whose bands flow continuously across three sizes, navy on cream. A third ink, vermilion, fills only the closed regions that fall inside a word or number, so the message surfaces from the pattern, slightly out of register. It feels crafted, clever and graphic, like a gig poster made by a mathematician.

**Use it for** title and section slides, one big reveal (a number, a short word, a date), talks about systems, networks, routing, design or craft, conference and festival identity, and posters. **Avoid it for** dense data or long reading, very small screens, fast-changing content, and audiences who may find dense high-contrast patterns uncomfortable.

## Palette
| Role | Hex |
|---|---|
| Dark ink (tile fills, bands on odd levels, labels, axes) | navy `#141E3A` |
| Paper / light ink | cream `#F2E9D4` |
| Third ink: the hidden word, label shadows, the answer | vermilion `#E8562C` |
| The socket left by a tile mid-turn | deep navy `#0A0F20` |
| Dimming wash over the tiling behind a title | cream at 35% |

Three inks only. The vermilion prints *under* the navy: over cream it multiplies to a warm red; inside the letters, navy warms 30% toward it. Never use it as a background.

## Typography
- **Labels:** `400 "Arial Black", "Segoe UI Black", Arial` in capitals, cream on a navy block (or navy on vermilion), padded 0.6em, block height 1.9em, with a vermilion copy of the block 3px down-right as misregistration. Sizes 28–46px; the running header is a 28px block at the top left.
- **The hidden word:** the same face at 480–540px, used only as a mask that decides where the maze refines and where the vermilion prints. **Legibility rule:** a hidden *number* has at most 2 characters, each at least about 45% of the frame height (≥ 330px at 720), and the beat always **ends with the value confirmed in solid type** (the 120px navy key number or a tag). Never rely on the maze alone for anything the audience must read; a hidden *word* (up to 3 letters) is decoration plus confirmation, same rule.
- **Key numbers on paper:** 120px navy over a vermilion copy offset 5px.
- Minimum sizes at 1280×720: headline block 36, any label the viewer needs 24 (28 for video), key number 64.

## Texture and finishing
- **Multi-scale tiling** (essential): 160px tiles in an 8×5 grid (centred vertically), split into quarters with odds 55% / 32% / 12% down to 20px. Tiles under the hidden word always refine to the finest level. Neighbours never differ by more than one level, or the bands can't meet.
- **Third-ink regions** (essential): everything under the word prints vermilion, plus every whole cream region (flood-labelled) that lies more than half inside it and is under 60,000px, so the letters take the maze's own edges.
- **Misregistration:** the vermilion screen sits 2px right and 1px down; while it slides in, it starts 18px/10px out.
- **Ink film:** a low-frequency mottle of about 3% plus 5% speckle, multiplied over everything; mono grain at 5% re-seeded 12 times a second; a 12% vignette.

## Shape language and layout
- **The tile** (Carlson's winged tile): a square in its fill ink, four corner "wing" discs of radius s/3 in the same ink that spill over the edges, and two quarter-annulus bands of width s/3 at radius s/2 around opposite corners. Children swap inks with their parent, which keeps every path continuous across scales.
- **Explaining scenes** sit on plain cream paper with the tiles used as objects: a block of tiles as a system, a single band traced in vermilion as a route, stacked tiles as bars.
- **Example cards:** cream squares with a 3px navy frame and a 3px vermilion offset.
- **Arrows:** 4–5px navy rules with a solid head 3.4× the line width (±0.55 rad).
- Margins of 24–60px on paper scenes; the hero tiling is full bleed.

## Motion grammar
- **Build (hero):** time is stepped at 15 fps. The 160px tiles are laid in a diagonal sweep from top left (starting 0.1s, over 0.8s); each finer scale then subdivides in its own sweep at 0.95s, 1.55s and 2.1s (0.5–0.55s each), paths re-routing as detail arrives. A fresh tile lands at 86% scale for two frames, then snaps to full size.
- **Reveal:** the vermilion screen is pulled across by a squeegee, a slanted edge moving left to right over 0.6s (ease-in-out), then slides into register over 0.9s (ease-out).
- **Transition:** re-lay the tiles. The frame is cut into 80px cells; each cell quarter-turns from the old scene to the new (0.14s, shrinking to 75% mid-turn) in a diagonal sweep that crosses the screen in 0.32s.
- **Change:** a "decision" is a tile making a quarter-turn (0.2–0.3s, ease-in-out), showing its deep-navy socket; a route is a vermilion band that runs along the path tile by tile.
- **Emphasis:** a vermilion ring (8px) drawn round the key number in 0.3s with a 15% punch; labels drop in from 50–60px above with a back ease (0.25s).
- **Never moves:** the tiles once laid (except a deliberate quarter-turn). No fades, blurs, glows or camera moves beyond a slow 10% pull-back on the opening.

## Data and diagrams
- **Bars:** columns of stacked 40px tiles on a navy block, laid one tile at a time (0.025s per tile, 0.11s between columns), on a 4px navy baseline. The bar that matters turns vermilion on the hit. The axis title is a label block.
- **Key number:** 120px navy with its vermilion offset copy, ringed on the hit; or, for the big reveal, hidden in the tiling itself (at most 2 characters, ≥ 45% of frame height), then confirmed in solid type as the beat ends.
- **Flow:** a maze of tiles where a vermilion band traces the route from an input to an output; turning a tile re-routes it.
- **Process:** label blocks in a row joined by arrows; the active one switches from navy to vermilion.
- **Keep words low:** one hidden word per slide (1–3 characters; numbers at most 2, always confirmed in solid type), label blocks of 1–3 words, at most four blocks per scene. Explanations go in speaker notes.

## Do / don't
- **Do** keep the bands continuous, refine the tiling under the word, let the vermilion sit slightly out of register, and give each slide a single message.
- **Don't** add a fourth colour, gradients, drop shadows, or thin outlines on tiles; don't hide more than about three characters in the maze.
- **Don't** copy a real poster, band, festival or brand identity, or a known artist's signature pattern piece; build your own tiling from a seed.
- **Clichés to avoid:** pattern behind every slide, and spinning the whole tiling for "energy".

## Apply to my topic
"Build **<topic>** as a motion deck in the Bold Type: Pattern Truchet style (`styles/bold-type/pattern-truchet.md`). Storyboard first: choose the one to three characters each reveal hides in the maze, and which tile turns carry each change."
