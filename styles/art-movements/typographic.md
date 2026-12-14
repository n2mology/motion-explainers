# Art Movements: Typographic

## The look
A 1960s Swiss-school concert poster, offset-printed in two inks: a strict 12-column grid, an enormous flush-left grotesk set tight, an asymmetric field of thick concentric arc segments over a red disc, and small precise information blocks hung from the grid. Red, black and warm white only. It feels exact and calm: order is the message.

**Use it for** design, architecture and engineering talks, strategy and principles, product announcements, cultural programmes, anything that should look rigorous without decoration. **Avoid it for** warm, emotional or children's topics, playful brands, data that needs more than two colours, and audiences who need pictures more than words.

## Palette
| Role | Hex |
|---|---|
| Paper (warm, never pure white) | `#F1EFE9` |
| Black ink: type, rules, arcs, pictograms | `#141414` |
| Red ink: the disc, the one key word or number, active states, wipes | `#E2231A` |
| Gridlines and minor rules in charts | `rgba(20,20,20,.18)` |
| Edge vignette on the paper (very faint) | `rgba(40,30,20,.07)` |

Two inks and paper, never a third colour, no tints of red. Knock-outs are paper showing through an ink block. Besides the disc, red marks at most two things per slide.

## Typography
- **Display:** `800 "Segoe UI", Arial, sans-serif` (renders as Segoe UI Black), flush left, letter-spacing −0.045em, leading 0.84. Hero headlines are sized to fill columns 1–8 exactly (110–180px); page headlines 96–112px. Pull it left 0.055em so the stem sits on the margin.
- **Key numbers:** same face, 96–150px, letter-spacing −0.053em, red, or paper when knocked out of a red block.
- **Labels and running header:** `600–800 28px "Segoe UI", Arial`, sentence case, no letter-spacing.
- **Info blocks** (title slides only): `400/600 13–16px`, line height 17px. They are texture; nothing the viewer must read goes below 24px.
- Minimum sizes at 1280×720: headline 56, any label the viewer needs 24 (28 for video), key number 64. Never centre or justify.

## Texture and finishing
The whole look depends on drawing ink on its own layer and printing it onto the paper (essential):
- **Ink mottle:** ink alpha drops by up to 7% under two noise fields, a fine 3px one (×1.5) and a broad 60px one.
- **Dropouts:** 0.15% of ink pixels lose half their ink (fixed positions, they don't flicker). Optionally add about 70 "hickeys", tiny donuts of missing ink 1.6–3.2px across.
- **Dot gain:** the ink layer drawn once blurred 1.2px at 12% alpha, then the ink layer itself with `multiply` on top.
- **Paper:** vertical fibre noise at 2.2%, a broad 30px cloud at 2%, grain at 3% (re-seeded 12 times a second in motion, fixed for stills), and a 7% warm vignette.
No shadows, gradients, glows or rounded corners anywhere.

## Shape language and layout
- **Grid:** 48px margins, 12 columns of 84px with 16px gutters (column `i` starts at `48 + 100i`). Everything starts on a column line; headline baselines sit on the bottom margin.
- **Rules:** 3px black rules along the top of each block draw out along the grid; 2px for chart axes; 1.5px hairlines with solid triangular heads (±0.42 rad) for arrows.
- **The arc field:** a red disc (r≈205) with 17 concentric black arc segments (radius 46 + 19k, stroke 12→5px), lengths in whole 22.5° modules, plus one red arc bleeding off the frame edge and a small paper-and-black centre point. Use it as the hero, a section opener, or a cropped corner motif.
- **Pictograms:** solid black geometric silhouettes with paper knock-outs.
- Asymmetry: big type bottom-left, the arc field top-right, small blocks top-left and bottom-right. At least a third of every slide stays empty.

## Motion grammar
- **Enter:** rules draw out left to right (0.6–0.7s, ease-in-out). The red disc opens (back ease, 0.5–0.8s). Headline lines rise out of their own baseline masks (0.5–0.55s, ease-in-out, 0.2s stagger). Info blocks step in column by column (0.3s, ease-out, 10px rise with fade, 0.12s stagger). Arrows draw 0.3s, ease-out.
- **The arcs** spin in and decelerate until they lock onto the 22.5° module (quadratic settle over about 3s), then drift at a mechanical 0.05 rad/s.
- **Transition:** a column wipe. 12 full-height red bands drop top to bottom (each 0.28s, ease-in-out, 0.025s stagger); the page swaps underneath at +0.58s; the bands lift off from the top from +0.6s. Use black for the final wipe.
- **Continuity:** the opening headline shrinks into a 28px running header at the top left (0.7s, ease-in-out) and stays; the section name sits right-aligned in red.
- **Emphasis:** a red block slams in behind the key number (0.2s, ease-out, growing left to right) and the number flips to paper. A wrong answer gets a 7px red strike-through and a red ×.
- **Never moves:** the grid, set type once it has landed, the margins. No bounce except the disc, no rotation of type, no fades between pages.

## Data and diagrams
- **Line chart:** an L of 2px black axes, 1px gridlines at 18% black with right-aligned 20px values, one red 5px line with an 8px dot on its tip, any context lines in black at 2px. Axis title above the axis, flush left; the x title right-aligned under the axis.
- **Bars:** solid black bars on the grid, the one that matters in red. Values set above the bars in 28px.
- **Key number:** huge and tight on the right columns, with a 28px label on the rule above and the before → after (`12 → 48`) in 36px below.
- **Process:** a step bar across column spans: a numeral plus a word per step, a 2px black rule over each, the active step's rule 6px red. Connections are hairline arrows. A loop is a hairline returning under the row.
- **Keep words low:** one headline of at most 6 words per slide, labels of 1–3 words, at most three info blocks of three short lines. The explanation goes in speaker notes.

## Do / don't
- **Do** put everything on the grid, keep red for the disc and the one or two things that matter, let white space work, and set headlines very large and very tight.
- **Don't** add a third colour, gradients, shadows, icons from a set, centred text, or decorative frames.
- **Don't** reproduce a specific famous poster, a real event's or venue's identity, or a national flag or brand's exact red with its mark; this red stays a printing-ink red, and the arc field is your own composition.
- **Cliché to avoid:** a cross emblem, and tilting the layout for "energy".

## Apply to my topic
"Build **<topic>** as a motion deck in the Art Movements: Typographic style (`styles/art-movements/typographic.md`). Storyboard first: lay every beat on the 12-column grid and name the one thing per slide that gets the red."
