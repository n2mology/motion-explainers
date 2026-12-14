# Explainer: Swarm Noir

## The look
A cinematic explainer that cuts between two worlds. The **world** is a dark 3D stage: a black floor with a thin grid, many tiles outlined in a warm coral, hundreds of small glowing pieces streaming in toward one dark **monolith** whose top and band glow amber, a yellow ring at its foot, and one blue figure on a cyan tile that stands for the thing that matters. Bloom makes every bright edge bleed light, and the camera never fully stops. The **board** is flat black: thin outline cards, monospace rows with coloured verdicts, a three-zone gauge, a dot that runs a dotted path. Serif small-capital headings sit centred at the top of both. The world shows scale and pressure; the board shows the reasoning.

**Use it for** explainers about scale, load, crowds and filtering: many small things arriving at one point and how they get sorted, scored, let through or stopped. Systems, networks, logistics, epidemiology, ecology, markets, queues, risk and triage, for technical or curious general audiences, and short vertical clips (it is native to 9:16). **Avoid it for** calm or warm human stories, light and playful brands, dense tables, print handouts, and rooms or projectors that crush blacks (the world is mostly dark).

## Palette
| Role | Hex |
|---|---|
| Ground (world and board, never a gradient on the board) | `#000000`; world floor glow `#490E0C` fading to black |
| Floor grid | `#3A3432`, 1px |
| **Swarm and its tiles** (the many) | coral `#E96B5E`, highlight `#F9B3AC`, outlined tiles `#B8463A` |
| **Hero** (the one point everything flows to) | amber `#F6B24B`, hot yellow `#FEF574`, body `#17110F` |
| The figure that matters, a good path | blue `#6E9ACA` on cyan `#5FD3F0` |
| Board cards and system outlines | fill `#0F1527`, outline lilac `#ACA4E3` (`#68638C` muted) |
| Verdicts and the gauge | pass teal `#4DB9A2`, caution amber `#F6B24B`, stop coral `#E96B5E` |
| Ink and labels | `#FAFAFC`; muted `#9D9CAA` |

Colour is semantic. Coral is always "the many" or "stop", amber is the hero or "caution", teal is "pass", blue and cyan are the single good actor, lilac is the system's own structure. Never give the hero's amber to anything else in the world.

## Typography
- **Headings:** `700 Georgia, "Book Antiqua", serif` in **all small capitals** with 1px tracking, 30–36px, centred near the top, one line. Colour it by role: amber (the hero), coral (the threat or the many), lilac (the system), or white.
- **Big numbers:** Georgia 700 at 80–96px in coral or amber, with an optional small white unit word beside it.
- **Board rows and labels:** Georgia 700 at 20–22px for row names; `Consolas, "Cascadia Mono", monospace` at 18–20px for values, code, verdicts and floating labels.
- **Captions:** Georgia 400 at 22px in a dark rounded pill (`rgba(30,26,30,.85)`) near the bottom, coloured to match the beat's accent.
- Minimum 18px at 1280×720. One heading and one caption per screen.

## Texture and finishing
- **Bloom is essential**: every emissive edge (the swarm, the outlined tiles, the hero's top and band, the ring, the figure) glows. Downsample the frame, raises the contrast, blurs it and adds it back.
- The world gets a dark-red radial glow on the floor under the swarm; nothing else uses a gradient. Near pieces can be softly blurred for depth if you have the budget.
- The board is crisp: 1.5px outlines, 8px corner radii, no glow on text, no grain, no drop shadows. Only the travelling dot has a small glow.

## Shape language and layout
- **World:** a floor plane with a square grid (tiles about 1/30 of the floor's width), a scatter of outlined tiles thickening toward the centre, the monolith slightly behind the centre, the figure in the lower foreground on its cyan tile. The camera looks down at 30–35° from a three-quarter angle.
- **Swarm pieces:** short glowing streaks (motion-blurred small blocks), each moving inward on its own curve and period, so the stream is continuous.
- **Board:** one outline card per idea (three rows at most), a dotted line down to the next element, a three-zone gauge with a lilac needle and a big number, dotted lanes that fork to outcome labels, and an outlined box at the bottom for the destination. Comparison icons are simple concentric-ring glyphs with `=` or `≠` between them.
- **16:9 layout (1280×720):** heading at y 70, content in the middle 70%, caption at the bottom; the world fills the frame. **9:16 variant:** swap `W` and `H`; stack the board vertically, which is the source's native format.
- Corners keep clear, with no logos or watermarks.

## Motion grammar
Timings below were measured on the reference at 10–25 fps.
- **The world never holds.** The swarm streams, the camera spins slowly (about 2° a second) and pushes in about 12% over 8 s. 30–100% of the pixels change in every frame of a world scene.
- **The board moves in micro-beats:** a build of 0.3–0.5 s, then 0.3–0.9 s of stillness, then the next. Rows fade up about 0.35 s apart; verdicts appear about 0.3 s apart after the rows; a heading or caption fades in over 0.3 s.
- **Counts and gauges:** a big number counts up over about 0.9 s; the gauge needle swings over 0.8 s and the number beside it counts with it.
- **Travelling dot:** one dot runs a dotted path in about 0.5 s; the box it reaches glows or its outline brightens as it lands.
- **Scene changes:** world ↔ board is a **hard cut**. Within the board, use a **tint dissolve** (fade through a dim amber to black over about 0.5 s, then build from black). For the one big turn of the story, **flare**: the hero over-exposes to white from its centre outward over about 1 s, then hard-cut to the new scene.
- **Build-per-click, time-driven:** each Reveal fragment starts the next step's entrance. Every step is a function of its own seconds, so nothing loops on its own: a fast click simply draws the earlier steps finished and the new one from zero, and stepping back draws the step finished at once. The world runs on the wall clock across all steps.

## Data and diagrams
- **Distributions:** thousands of thin coral bars on black with one dashed limit line and a small label pill; the point is the shape, not the axis.
- **Scores:** the three-zone gauge (teal / amber / coral) with a big serif number; the dotted lanes below fork to three outcomes in the same three colours.
- **Evidence:** a card of three rows, each with a monospace verdict (`✓` teal, `✕` amber or coral).
- **Flows:** a dotted vertical path with one travelling dot and a glowing destination box. Use the world, not the board, to show volume.
- **Keep words low:** a heading of up to 5 words; card rows of 1–3 words; one caption of up to 8 words per beat; one big number per screen. The explanation goes in speaker notes.

## Do / don't
- **Do** alternate world and board: show the scale in the world, then explain the decision on the board, then return to the world for the summary.
- **Do** keep colour semantic and consistent, and keep exactly one hero and one highlighted figure in the world.
- **Don't** let the board animate continuously, add glow to board text, or use gradients on the board.
- **Don't** use any channel's or company's name, logo, watermark or wordmark, and don't copy a real product's interface; floating labels and cards are generic.
- **Clichés to avoid:** a padlock for "safe", a skull or a hooded figure for "attack", a brain for "smart", and matrix-style falling characters.

## Apply to my topic
"Build **<topic>** as a motion deck in the Explainer: Swarm Noir style (`styles/explainer/swarm-noir.md`). Storyboard first: name the many (the swarm), the one point they all reach (the hero) and the one that matters (the figure), then mark each beat as world or board."
