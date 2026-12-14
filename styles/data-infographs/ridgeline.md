# Data Infographs: Ridgeline

## The look
Sixty stacked traces of a noisy signal, drawn as thin cream lines on near-black, each one filled black underneath so it hides the traces behind it. The block sits centred like a scientific plate, with a small tracked monospace caption. It is plotted one line at a time like a pen recorder, then printed as cream ink on rough black stock. It feels quiet, rigorous and slightly eerie: many repeats of one measurement, settling into a shape.

**Use it for** distributions over time or across groups, many repeated measurements, a pattern emerging from noise, before/after sharpening, signal and frequency topics; scientific, engineering and design-literate audiences, and title or section slides that need gravitas. **Avoid it for** exact values, part-to-whole data, category comparisons with more than two highlights, cheerful or children's content, and anything that needs colour coding.

## Palette
| Role | Hex |
|---|---|
| Stock (background and every occluding fill) | `#050505` |
| Ink (traces, key number, title) | `#F2F0EA` cream |
| Secondary labels | `rgba(242,240,234,0.6)` (0.55–0.72 for captions and row labels) |
| Axis, inactive steps | `rgba(242,240,234,0.4)` |
| Empty ruled stack (before data arrives) | `rgba(242,240,234,0.24)` 1px hairlines |
| Pen-head glow while drawing | white at 70% → 0, 7px radius |

There is no colour. Emphasis comes from line weight (1.25px normal, 2.2–2.6px for the one trace that matters), size and position, never hue.

## Typography
- **One monospaced family:** `Consolas, "Lucida Console", "Courier New", monospace`.
- **Title:** `700 24px`, all caps, tracked +3px, top-left at (40, 52–56). Hook version `700 56px` tracked +8px, centred, docking to the corner.
- **Axis and row labels:** `700 26px` on the axis, `400 24px` for first/last row labels, right-aligned 16px left of the block.
- **Key number:** `700 84px`, tracking 0, with a `400 22px` caps label tracked +3px above it and a 3px × 170px underline when it lands.
- **Caption / takeaway:** `700 30–44px` centred at the bottom, revealed letter by letter.
- The still's 10px plate caption is decoration only; nothing the audience must read goes below 22px.

## Texture and finishing
- **Occlusion (essential):** every trace is drawn as a black-filled shape (down to 40px below its baseline) and then stroked, top row first, so lower rows overlap upper ones. Without this the look disappears.
- **Ink spread (essential):** a half-resolution copy of the frame added back with `'lighter'` at 22%, a quarter-resolution copy at 7%: the cream bleeds a hair into the stock.
- **Ink density:** a blotchy multiply so cream prints at 81–100% strength.
- **Stock:** a warm lift (+5–11 red, +4–9 green, +2–5 blue) and 900 faint fibres (3–14px, values 8–20).
- **Grain (essential):** monochrome noise at 6%, reseeded 12 times a second.

## Shape language and layout
- **The trace:** sampled every 1.5px, 1.25px wide, round joins. The signal lives in a central window (a sin^1.4 envelope over the middle 76%); outside it only fine noise (amplitude about 1px) remains, so the edges stay flat.
- **The block:** 60 rows, 6.6–7.6px apart, 380–580px wide, centred (optically nudged 4px down so the peaks have room). Peaks can rise about 60px above their baseline.
- **Axis:** a 1.5px hairline at 40% about 26px below the last row, with 9px ticks and 26px labels. Re-paint the band under it black first.
- **Annotations:** 2px hairline arrows with 12px open heads, 2px brackets grouping rows, a 2px dashed (6/6) target curve, a hand-scribbled ring. Everything is a line; there are no boxes or fills except black.

## Motion grammar
- **Enter:** rows are plotted from the top, each swept left to right in 0.24s (ease-in-out), starting 0.036s after the previous one (0.026s / 0.22s for a fast run); a soft glow rides the pen head while it draws.
- **Hold:** the signal stays live: fine noise drifts (time × 0.8 and × 0.3) and peaks breathe ±25%.
- **Caption:** fades up letter by letter: letters start across 0.5s, each fading in over 0.15s.
- **Transitions:** one hero trace (3× height, 2.2px) sweeps across the full width over 1.4s as the hook; the title docks to the corner (0.8s ease-in-out). Magnified traces shrink back into the stack in a 0.8s ease-in-out morph. Scenes cross-fade over 0.4s.
- **Emphasis:** the key trace thickens to 2.6px; the key number counts up in step with the plotting, then its underline draws (0.5s).
- **Never moves:** the block position, the axis and labels once set. No colour flashes, bounces, 3D rotation or parallax.

## Data and diagrams
- **Rows are observations:** each row is one day, run, group or sample over the same x axis (time of day, position, frequency, score). Order rows so the story reads top to bottom.
- **One shape to notice:** the peak that drifts, sharpens or splits. Bracket it and label it in 24px bold, two lines at most.
- **Magnified rows** (2× height, 2.2px) for a step-by-step: three rows stacked with a 30px label at the left, the active one in full ink, the others at 40%.
- **Key number** right of the block, counting up as the rows plot.
- **Keep words low:** a title, two axis labels, first and last row labels, one number and one bracket note. Everything else goes into speaker notes.

## Do / don't
- **Do** use real, ordered data, keep the occlusion, keep everything cream on black, and give the block an axis and labels.
- **Don't** add colour, gradients, gridlines, legends, area fills in grey, or 3D perspective.
- **Don't** reproduce the famous record-sleeve composition (a lone square block, no axis, no labels) or name any band, album or label. Evoke the scientific plate; keep these hexes or shift them.
- **Cliché to avoid:** stacked lines as wallpaper with no meaning. Every row must be a measurement you can name.

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Ridgeline style (`styles/data-infographs/ridgeline.md`). Storyboard first: say what one row measures, what the x axis is, and which shape the audience should watch emerge."
