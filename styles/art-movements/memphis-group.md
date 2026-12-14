# Art Movements: Memphis Group

## The look
Early-80s Milanese design maximalism as cut-out animation: two clashing pastel grounds split by a diagonal, bold primary shapes with thick black outlines and hard offset shadows, squiggles, zigzags, dot grids, terrazzo chips and confetti, all orbiting one chunky tilted speech-bubble headline. Loud, cheerful and deliberately a bit too much.

**Use it for** upbeat launches and announcements, onboarding, workshops, creative and design talks, youth and festival audiences, "three things to know" explainers. **Avoid it for** sombre or sensitive topics, crisis or legal communication, dense data, and audiences that read loudness as a lack of seriousness (boards, clinical, finance).

## Palette
| Role | Hex |
|---|---|
| Ink: every outline, every hard shadow, dots and dashes | `#151515` |
| Pastel grounds, always two per scene split by the wedge | pink `#F9C3D2`, mint `#A9E5D0`, lilac `#CBB8F4`, butter `#FFF0A6` |
| Paper for tags, cards, stickers and terrazzo base | cream `#FFF8EC` |
| Brights for shapes, words and bars | magenta `#FF4F9B`, blue `#2B62FF`, yellow `#FFD02E` (the headline bubble), teal `#00B2A0`, red `#FF5A3C` (alarms, the counter) |
| Textures | bacterio dashes `rgba(21,21,21,.55)`; dots inside shapes `rgba(21,21,21,.35)`; grid lines on cards `rgba(21,21,21,.5)` |

Pastels are only grounds and cards; brights are only objects. Pair grounds as pink/mint or butter/lilac; the two headline lines take two brights (magenta over blue).

## Typography
- **Chunky display:** `400 84–92px "Arial Black", "Segoe UI Black", Impact` in capitals, letter-spacing −1px, drawn three times: a black copy offset by 7% of the size, a black stroke of 9% of the size (at least 4px), then the bright fill. Takeaway lines 68px; key numbers 120px; counters 64px.
- **Tags and captions:** `700 22–30px "Berlin Sans FB", "Segoe UI", Arial`, black on a pastel or cream pill.
- Minimum sizes at 1280×720: headline 56, any label the viewer needs 24 (28 for video watched on a phone), key number 64. Never set running text in the chunky face.

## Texture and finishing
- **Hard offset shadow + black outline on everything** (essential): shadow is a solid black copy offset down-right, 10–16px for big shapes, 4–8px for tags, arrows and stickers; outlines 5–6px (3–4px on small items). No blur, ever.
- **Bacterio dashes** on the ground (essential): about 260 tiny black ellipses (3–7 × 1.6px, random angle) scattered across a scene.
- **Terrazzo**: a quarter or half disc in a corner filled with cream and about 2,400 attempted chips (3–11px polygons with 3–6 sides, 8% of them doubled) in the brights plus black.
- **Pattern fills inside shapes**: 18px dot grids, 22px stripes across half a circle, 24–30px line grids on cards.
- **Print grain**: monochrome noise at 5% over the whole frame, re-seeded on each step (12 a second). Subtle, but it stops the flats looking digital.

## Shape language and layout
- Geometric primitives only: circles, triangles, rectangles, semicircles, quarter discs, starbursts (10–16 spikes), plus sine squiggles and zigzags drawn as thick bright strokes inside a black outline. Tags are full pills.
- **Ground:** colour A fills the frame; colour B is a wedge from x≈860 at the top to x≈600 at the bottom.
- **Decor stays at the edges:** one terrazzo quarter disc in a corner, one dot-grid or line-grid card, one squiggle along an edge, 8–9 confetti pieces (triangles, sticks, dots). The centre belongs to the story.
- **Hero:** a speech bubble (rounded 34–46px, a tail) tilted −0.04 to −0.06 rad, with a small typing-dots badge on its corner. After the opening, it shrinks to a corner sticker at 42% and stays as the header.
- **Arrows** are fat outlined shapes (shaft 16–22px; head 1.3× wide, 1.6× long) with a 6px hard shadow. Everything is tilted a little (±0.02–0.12 rad); nothing sits square.

## Motion grammar
- **On twos:** quantise time to 12 steps a second (`Math.floor(t*12)/12`) for all motion. This is what makes it feel cut out.
- **Enter:** shapes pop on with a back (overshoot) ease, 0.25s (words 0.2s, big items 0.3s), staggered 0.12–0.15s. The wedge slides in from the right (0.33s, ease-out). Squiggles and zigzags draw themselves on over 0.4s (ease-in-out). The bubble squash-and-stretches in over 0.4s (x +25%, y −18% at mid-pop). Confetti bursts out of the bubble (0.4s, ease-out, 60px arc). A sticker slaps on in 0.2s from 135% scale and −0.35 rad.
- **Transition:** a striped polka-dot band (85px stripes in the brights, black dots), tilted −0.35 rad, swipes left to right across the whole frame in 0.85s; the scene swaps behind it at +0.42s.
- **Emphasis:** a spinning starburst behind the key thing (0.6–0.8 rad/s) with a confetti burst; the active item pulses at 112%; counters are stickers that swell 6% on every other step.
- **Idle:** everything bobs off-beat by 3–6px (`sin(t·2.4 + phase)`); typing dots bounce 6px in sequence.
- **Exit:** the band swipe covers it, or the hero shrinks into the corner sticker (0.6s, ease-in-out).
- **Never moves:** the ground and its decor after they land. No fades, blurs, smooth 60fps tweens or 3D.

## Data and diagrams
- **Bars:** chunky outlined blocks with hard shadows on a 12px black baseline slab, cycling magenta, blue, yellow, teal, with alternating stripe or cream-dot fills. They spring up one by one (back ease). Label with pill tags, not axes; no gridlines.
- **Key number:** chunky type over a spinning yellow starburst, with a pill tag above naming it and a small mint tag below for the before → after (`12 → 48`).
- **Counters:** a cream sticker card with the number in red chunky type; it swells on each tick.
- **Process:** three patterned primitives (circle, triangle, square) chased by fat arrows; the active one pulses. A zigzag bolt carries an error or feedback back.
- **Keep words low:** the bubble holds at most 4 words in two lines; tags are 1–3 words; one caption sticker of at most 5 words per scene. Everything else goes in speaker notes.

## Do / don't
- **Do** give every object an outline and a hard shadow, keep the centre clear for the story, tilt things, and hold motion on twos.
- **Don't** soften it: no blurred shadows, gradients, transparency fades, thin lines or photographs.
- **Don't** copy real Memphis furniture pieces, named designers' signature patterns, or any brand's mark, mascot or exact palette; evoke the movement with your own shapes.
- **Clichés to avoid:** confetti over the content, a bubble that says "WOW!", and decor so dense the idea gets lost.

## Apply to my topic
"Build **<topic>** as a motion deck in the Art Movements: Memphis Group style (`styles/art-movements/memphis-group.md`). Storyboard first: give each beat one tilted hero object in the centre, its decor pushed to the edges, and the scene's two pastel grounds."
