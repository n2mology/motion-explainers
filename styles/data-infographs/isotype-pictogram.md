# Data Infographs: Isotype Pictogram

## The look
Interwar picture statistics in the Vienna Method tradition: rows of identical flat pictograms where every symbol is a fixed quantity and a cut symbol is the remainder, printed in three muted litho inks on warm paper, on a strict grid with tracked geometric capitals. Symbols land with a rubber-stamp thump on a stepped clock. It feels civic, honest and patient: counting made visible.

**Use it for** quantities people can picture: populations, households, jobs, resources, before/after counts, comparisons of two groups over a few years; public-sector, education, museum and general audiences. **Avoid it for** continuous trends with many points, precise decimals, abstract quantities nobody can draw, more than three categories, and slick product or luxury tones.

## Palette
| Role | Hex |
|---|---|
| Paper | `#EFE7D4` |
| Ink (lettering, rules, arrows, takeaway block) | `#26231F` |
| First quantity (e.g. people) | blue `#294C63` |
| Second quantity, and wrong / alert marks | red `#C2432C` |
| Index column, highlight band, a third category | ochre `#D49A33`; band at `rgba(212,154,51,0.35)` |
| Row hairlines | `rgba(38,35,31,0.18)`, 1px |
| Inactive step blocks; ghost of a missing fraction | ink at 12%; ink at 16% |

Each ink means one thing for the whole deck. Never tint, shade or gradient a symbol: it is solid ink or it is paper.

## Typography
- **Family:** `"Century Gothic", "Segoe UI", Arial, sans-serif` (geometric capitals; Century Gothic is an Office font, the rest is the core fallback).
- **Title:** `700 40px`, all caps, tracked +5px, centred (hook up to 84px, tracked +8px). **Subtitle:** `400 18–30px`, sentence case, tracked +0.6px.
- **Index labels (years, rows):** `700 26–28px`, tracked +1.5–2px. **Keys:** `400 18px` ("each = 1,000 people").
- **Key numbers:** `700 72–96px`, tracked +2–3px, in the ink of the quantity they describe, with a `700 18–28px` caps label tracked +3–4px.
- **Footer / source:** `400 14–15px`, the only size below 18px.

## Texture and finishing
- **Ink-film wear (essential):** after all ink is drawn into its own layer, a wear mask is removed from it (`destination-out`): low-frequency density drift (up to 34% thinner), an orange-peel stipple (about 7% plus 3.5% random), pinholes (0.16% of the pixel count, 0.5–1.9px, 25–80% strength) and 140 faint horizontal roller streaks (20–110px long, 9%). Paper shows through the flat fills; the fills stay flat.
- **Paper:** flat `#EFE7D4` with faint horizontal fibres (about 2%), then a warm multiply mottle (`rgb(150,120,80)`, up to 6%) over everything.
- **Grain:** monochrome noise at 5%, reseeded 8 times a second.
- No outlines, shadows, gradients, rounded cards, 3D or glow. Shapes are silhouettes with details cut out to paper (a door, a screen, a gap between legs).

## Shape language and layout
- **Pictograms:** one silhouette per concept, drawn in a 26–32 × 44 box, all at the same scale, facing the same way. Details are negative space. A family of symbols shares proportions and weight.
- **The grid:** a central index column (ochre, about 96px wide) holding the years; one quantity grows leftward from it, the other rightward; rows 66–84px apart on a 36–40px symbol pitch; 1px hairlines between rows.
- **Keys at the column heads:** a small symbol (0.62 scale) beside "each = …". Every chart states its unit.
- **Rules:** a 2px ink rule under the title (600px, centred) and a full-width 2px footer rule with margins of 70px.
- **Flat arrows** (a straight shaft plus a broad triangular head, 12–30px thick) carry flow; a red arrow curling back is feedback or error.

## Motion grammar
- **The stepped clock:** everything inked appears on a 12 fps grid (`Math.floor(t*12)/12`). A stamp shows one frame oversized (1.14–1.15×, 80% ink), then sits.
- **Enter, in order:** title fades up 8px over 0.34s; subtitle at 0.25–0.6s; the title rule draws from centre outward (0.45s, ease-out); keys at 0.5–0.84s; the index column drops down (0.5s, ease-out); index labels stamp at 0.06s intervals.
- **Rows:** symbols stamp outward from the column, one every 0.042s, rows in sequence with a 0.05s pause, both sides together. Numerals are re-stamped in round steps, never smoothly counted.
- **Emphasis:** the key number stamps in large; the winning row gets an ochre band printed under it; a wrong answer blinks its block red at 3Hz and takes a stamped red cross.
- **Transitions:** one long chart sheet; the camera pans to the next panel (0.6–0.7s, ease-in-out, in smooth time). In Reveal.js, use `transition: 'slide'` horizontally.
- **Exit / takeaway:** a full-width ink block stamped with paper-coloured capitals.
- **Never moves:** symbols once stamped, rules, keys, the paper. No bounces, spins, fades on symbols, or smooth scaling.

## Data and diagrams
- **Unit charts only:** quantity = number of symbols; never resize a symbol to show size. Round to quarter symbols; a partial keeps its inner part, cut vertically, and its missing part may ghost at 16%.
- **Scores and shares:** rows of 10 tick symbols, the filled part in blue, the rest ghosted, the percentage at the row end in `700 38px`.
- **Process:** three ink blocks in a row joined by flat arrows; the active block is solid ink with paper capitals, the others 12% ink.
- **Always:** a key per symbol, and "Figures are illustrative" when they are.
- **Keep words low:** a title, one subtitle, one key per symbol, index labels and one key number. Labels are capitals of 1–3 words. Explanations go into speaker notes; the symbols do the talking.

## Do / don't
- **Do** choose symbols anyone can name at a glance, keep one scale per chart, state the unit, and let rows line up so lengths compare.
- **Don't** use more than three inks, outlines, shading, perspective, stock icon sets, emoji, or pie charts.
- **Don't** copy a historical studio's exact symbol sheets, signatures or a living brand's pictogram family; draw your own silhouettes. Evoke the method; keep these hexes or shift them.
- **Cliché to avoid:** "infographic" clip-art (people icons in a circle, gradient arrows, icons as decoration). Every symbol here counts something.

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Isotype Pictogram style (`styles/data-infographs/isotype-pictogram.md`). Storyboard first: for each slide name the quantity, its pictogram and its unit ("each = …")."
