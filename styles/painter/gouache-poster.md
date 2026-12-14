# Painter: Gouache Poster

## The look
A mid-century travel poster hand-painted in gouache: six flat, opaque, matte colours stacked in receding layers (sky bands, far ridges, near hills), dry-brush raggedness where each colour's edge thins out, a hand-trimmed cream border, and a bold lettering band along the bottom. Warm, optimistic and calm, like an invitation.

**Use it for** places, journeys and timelines, sustainability and nature topics, culture and tourism, a vision or "where we're heading" talk, and any story that suits one big, serene image per slide. **Avoid it for** dense data, fast-changing numbers, urgent or alarming messages, close-up UI or code, and anything that needs many labels.

## Palette
| Role | Hex |
|---|---|
| Navy (lettering band, nearest hills, text on light paint, axis) | `#1E3442` |
| Teal (mid ridges, structures, context bars) | `#2F7F83` |
| Orange (sun, the starburst stamp, the bar that matters) | `#E0612B` |
| Mustard (light, lit windows, small lines in the band, arrows) | `#F2B440` |
| Rose (upper sky, shadow sides, return arrows) | `#EAA58A` |
| Cream (the board, border, lettering, snow caps) | `#F3E7CC` |

Distance is made by **tinting toward cream**: far ridges are teal mixed 50% toward cream, sky bands are rose at 0% and 45% plus mustard at 50%. Shadows are colour mixes (teal 35% toward navy, rose 25% toward orange), never black. Use no colour outside these six and their cream tints.

## Typography
- **Lettering band and titles:** `700 "Bahnschrift Condensed", Impact, "Arial Narrow", sans-serif`, all caps, tracked +3 to +6px. Band line 84–132px; a hook title up to 140px.
- **Small lines and labels:** `400 "Gill Sans MT Condensed", "Bahnschrift Condensed", "Arial Narrow"`, caps, tracked +2 to +5px, 24–46px, often in mustard on navy with a 4px rule underneath.
- Lettering is **painted** like every other shape (passed through `paint()` with a small edge), so it has the same dry, slightly ragged edge.
- **Minimums at 1280×720:** band line 84, labels 24, key number 100.

## Texture and finishing
All four passes are essential; without them it is just flat vector art:
- **Ragged dry-brush edge:** each shape's mask is blurred (2.5–4px for big areas, 0.6–1.4px for lettering and small parts), then thresholded against anisotropic noise with a roughness of 0.3–1.0. Edges break up along the brush direction.
- **Brush bands in the body:** up to ±5% value variation in broad bands along the stroke, with diagonal brushing for slopes and vertical for towers and bars.
- **Edge ridge and chalk:** paint is 6% darker just inside its edge; a lumpy 3% chalky bloom sits on top.
- **Board tooth:** static grain of about ±5 levels added over everything (slightly less in blue).
- The **cream border** is 20px, hand-trimmed (painted too), with a 9px cream rule above the lettering band at y 560.

## Shape language and layout
- Flat silhouettes only: no outlines, no gradients, no glow, no soft shadows. Form comes from stacking value layers back to front.
- **Composition:** sky bands at the top, a sun or a large orange disc, 2–3 ridge layers getting darker and nearer, then the navy lettering band (y 572–720). One foreground silhouette (a tree, a post, a figure) frames one side.
- Details are simplified: windows are rows of 6×4 slits, people are small block figures, birds are two curved strokes, water is broken horizontal bars of reflected colour.
- **Grid:** 20px border, a 52px left margin for lettering, the band's small lines right-aligned at x 1230.

## Motion grammar
- **Enter = painting on.** Each colour is one brush pass that sweeps across its shape over 0.3–0.5s (smoothstep), with a dry, ragged leading edge. Horizontal shapes sweep left to right, vertical ones bottom to top. Passes go back to front, overlapping, 0.1–0.25s apart: sky, sun, far ridge, mid ridge, near hills, details, band, lettering.
- **Transition:** a **fresh coat of cream** swept across the board in 0.45s (edge 6px, extra rough), then the next poster is painted over it.
- **Emphasis:** an orange starburst stamp grows in 0.15s behind the key word or number; a number is **repainted** in place (one quick dab per change, at most 12 a second); a 6px orange underline paints under the band line.
- **Ambient life (slow):** the sun rises about 66px over 4s; steam or smoke puffs loop every 2s; windows switch on in rows on 4 Hz steps; a slow push-in of 3.5% over 6s inside the border.
- **Exit:** painted over, never faded or slid away.
- **Never moves:** the border, the band and its rule. No fades, bounces, rotations or camera cuts.

## Data and diagrams
- **Bars:** flat columns painted bottom-up (0.3s each, staggered 0.15s) on an 8px navy axis. Context bars are teal tints; the one that matters is orange.
- **Key number:** navy lettering 100–132px on an orange starburst (12 points, inner radius 68%), or repainted inside the lettering band.
- **Process diagrams:** flat poster arrows (a rectangular shaft and a triangular head) in cream, mustard or rose, with a navy label painted on the shaft. A return arrow is rose and runs underneath. Steps are simple flat pictograms (a building, a card, a tower), never icons with outlines.
- **Right / wrong:** a teal painted tick; a navy painted cross over an orange starburst.
- **Keep words low:** one band line per poster (4 words or fewer), one small line, and at most 3 painted labels of 1–2 words. The image carries the idea; the explanation goes into speaker notes.

## Do / don't
- **Do** limit each poster to the six colours and their tints, paint back to front, and let one orange element carry the emphasis.
- **Don't** imitate a real railway, airline, park-service or tourism-board poster series: no real logos, liveries, route names or a known artist's signature or composition. Evoke the era with your own places and words.
- **Don't** use outlines, gradients, drop shadows, photo textures, sepia "aged" filters or more than one starburst per poster.
- **Clichés to avoid:** a palm tree and sailboat on every slide, fake "EST. 19XX" seals, and "VISIT ___" as every title.

## Apply to my topic
"Build **<topic>** as a motion deck in the Painter: Gouache Poster style (`styles/painter/gouache-poster.md`). Storyboard first: one poster per idea, listing its paint passes back to front and its band line."
