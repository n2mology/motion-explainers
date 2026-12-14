# Retro: ASCII Demoscene

## The look
A 90s demo intro on a CRT: everything is made of characters on a strict monospace grid, glowing in hot gold, cyan and violet on near-black. Titles are giant block letters built from `█▓░` cells, solid forms are shaded with a luminance ramp of punctuation, boxes are drawn with box-drawing lines, and a dim plasma swirls behind it all.

**Use it for** developer talks, maker culture, games and computing history, launch teasers and hackathon openers. **Avoid it for** sombre or clinical subjects, photographic material, dense tables, executive finance reviews, and audiences who need large plain text.

## Palette
| Role | Hex |
|---|---|
| Screen (the only background) | `#05040A` |
| Frames, axes, secondary labels | cyan `#0DDFF2` |
| Reverse-video title bar behind white text | `#088691` |
| Arrows, active step, takeaway | gold `#FFD633` (black text on it for reverse video) |
| Card and item frames | magenta `#D147D1`; second category pink `#FF4DA6` |
| Error, emphasis box | red `#FF3333` |
| Correct / pass, rarely | green `#25F447` |
| Block-letter drop shadow | `#8A0F8A` |
| Raster scan row | `#9AEFFF` |
| Plain text that must pop | `#FFFFFF` |

Ramps, not flat fills: block-letter titles run **gold → hot pink top to bottom** (`hsl(48→-20, 100%, 62→52%)`); key numbers run **cyan → violet** (`hsl(185→260)`); bar charts step their hue `260 - i·8` across the bars (violet → teal). The plasma is `hsl(250–310, 66%, 14–36%)`, kept dim so it never competes.

## Typography
- **Grid type:** `600 12px "Lucida Console", Consolas, "Courier New", monospace` in 8×12 cells (160×60 grid at 1280×720). This size is texture and small print only: plasma, box lines, readouts, the corner header.
- **Labels the viewer must read:** double-size rows, `600 28px` in the same stack, each character spanning 2×2 cells. Never below 28px.
- **Headlines and key numbers:** block letters. Text is rendered at `bold 11px Tahoma, Verdana` into a tiny bitmap, thresholded at alpha 120, and each pixel becomes one cell (`█` top half, `▓` bottom half, `░` shadow one cell down-right). A letter is then about 56×100px; fit about 20 characters across.

## Texture and finishing
All passes are essential; without them it is a flat terminal.
- **Phosphor glow:** the glyph layer is drawn twice: additive at 80% through `blur(6px)`, then crisp on top.
- **Wide bloom:** a further additive pass at 35% through about `blur(14px)` (the source did 3.5px at quarter resolution).
- **Scanlines and aperture grille:** one cached multiply layer: every 3rd pixel row at 72%, and an RGB stripe that dims the other two channels by 12% per column.
- **Vignette:** radial, transparent from 30% of the short side to black at 55% at the corners.
- **Dither cells:** `▓ ▒ ░` are drawn as real pixel patterns (staggered holes, 2px checker, sparse dots), not font glyphs, so they read as VGA shades.

## Shape language and layout
- **Everything snaps to the 8×12 cell.** No diagonal lines except `╲ ╱` cell runs (a red cross-out); no curves except through the luminance ramp.
- **Boxes:** single-line `┌─┐│└┘` for components; a reverse-video title tab (`' TITLE '`, white on `#088691`) on the top edge. Double-line `╔═╗║╚╝` only for the emphasis box.
- **Arrows:** `────►` runs; a feedback path is an axis-aligned elbow with a `●` riding the tip while it draws.
- **Solid forms** (a sphere, a ring, a terrain) are lit per cell and mapped onto the ramp ` .,-~:;=!*#$@`, hue drifting slightly with brightness.
- **Layout:** a 2–4 cell margin. The block headline occupies the top quarter; the working area is below. After the first scroll, the question pins as a reverse-video header bar on rows 1–2 with a beat counter (`2/4`) at the right.
- Optional set dressing: an info panel with dot leaders (`obj ...... value`), copper bars, a rainbow sine-scroller.

## Motion grammar
- **Enter:** plasma thickens in over 0.8s in 6 visible steps. Block letters print **column by column** (0.6–0.7s per line, the next line 0.5s later). Small text types at about 16 characters/s behind a `█` cursor that blinks 2.5 times a second. Boxes draw their frame clockwise in 0.5s; arrows run out in 0.4–0.6s. Info lines print every 0.08s.
- **Solid forms** are rastered top to bottom behind a bright scan row (`▄` in every other cell, `#9AEFFF`) over about 1.2s.
- **Transition:** the terminal **scrolls a whole screen (60 rows) in 0.5–0.6s**, ease-in-out (cubic), quantised to whole rows. That is the scene change. Copper bars open from the centre row outward, one row per 0.07s.
- **Emphasis:** reverse-video the active step; a double-line red box around the key number that blinks 3 times a second for 0.5s, then holds; the block letters flash 25 points brighter for about 0.12s; a wrong value gets a red `╲╱` cross-out.
- **Counters:** block digits, ease-in (power 2.2) over about 2.6s. Bars grow one after another, 0.0875s apart, about 1.4s for the set.
- **Never moves:** the grid. Nothing slides between cells, rotates, scales or fades; only the sine-scroller rides sub-cell.

## Data and diagrams
- **Bar charts:** block bars 4 cells wide (`▓` left edge, `█` body, `▒` right edge, `▄` cap), hue stepping across the set. Axes are `│` and `└───`; tick values in grid type, the axis title as a double-size label.
- **Key number:** block digits in the cyan → violet ramp, a double-size label above it, a red double-line box when it lands, and `before > after` in gold underneath.
- **Process:** double-size step names in a row joined by `──►`; the active step is reverse video (black on gold). Loops return along a `└────┘` elbow with `▲`.
- **Components:** boxes with title tabs; items step cell by cell along arrows between them.
- **Keep words low:** one block-letter line per screen (3 words at most), step names of one word, labels of 1–3 words. The screen is the diagram; the explanation goes in speaker notes, never in typed paragraphs.

## Do / don't
- **Do** keep every element on the cell grid, use the ramp for anything solid, and save red for the error or the emphasis box.
- **Don't** use smooth vector shapes, proportional type, gradients outside the ramps, drop shadows or soft fades.
- **Don't** copy real demo groups, party names, game titles, scene logos or a specific platform's boot screen; write your own greetings and invent your own group tag.
- **Clichés to avoid:** green-on-black "hacker" rain, "ACCESS GRANTED" screens, a skull logo, and a sine-scroller carrying the actual message (it is decoration only).

## Apply to my topic
"Build **<topic>** as a motion deck in the Retro: ASCII Demoscene style (`styles/retro/ascii-demoscene.md`). Storyboard first: one block-letter line per screen, with the cell-grid component (box, bar, ramp-shaded form) named for each beat."
