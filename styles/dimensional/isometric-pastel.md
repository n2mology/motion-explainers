# Dimensional: Isometric Pastel

## The look
A clean vector isometric illustration: a floating floor tile in true 30° projection, with blocky buildings and props in flat three-tone shading, soft pastels, one coral accent, white pill labels and long soft shadows falling to the lower right. Calm, orderly and friendly.

**Use it for** systems, workflows, product and service overviews, operations and infrastructure, for business or general audiences who want clarity without coldness. **Avoid it for** emotional, human-centred or sombre stories, fine-grained data, and anything needing real perspective or photographic texture.

## Palette
| Role | Hex |
|---|---|
| Backdrop, diagonal gradient (0 → 55% → 100%) | `#f6efe8` → `#efeaf4` → `#e4e3f3`, a staggered dot grid `rgba(120,110,170,.10)`, a white glow behind the tile |
| Floor top / slab sides / slab under-layer | cream `#fbf8f3` / lilac `#cfc6ea` / `#b9addf`; paving grid `rgba(170,160,205,.2)` |
| Ink (titles, numbers) / muted (labels, dek) | `#2d3058` / `#7b7aa3` |
| Object pastels | periwinkle `#aab6e8`, steel `#8e9bd0`, ice `#dbe3f6`, peach `#ffd9cf`, mint `#8fd9bd`, dark navy `#4a5488` for screens and connectors |
| Foliage, trunks | `#7fc8a8` and `#a3dcc0` round crowns, trunks `#b79a8a` |
| **Accent, one at a time** | coral `#ff6b5b` (text, dots, emphasis rings); coral object faces `#ff8a7a` |
| Right / wrong | mint `#3ccf9a` / coral `#ff6b5b` |
| Shadows | `rgb(110,96,170)`: cast shadows at 16%, tile drop shadow at 14% |

## Typography
- One family: `"Segoe UI", Arial, sans-serif`; weight 800 resolves to Segoe UI Black.
- **Title:** `800 46px` ink (a hook title up to 66 px), with a coral bar 40×7 px, radius 3, sitting just above it.
- **Dek:** `400 22px` muted, one line. **Tags:** `700 24px` ink on white pills. **Key numbers:** `800 66px` with a `600 24px` muted label on a white card (radius 26). **Takeaway:** `800 44px` on a wide pill with a coral dot.
- **Painted floor labels:** `800 20–30px` in `rgba(150,140,200,.55)`, drawn in the floor plane (transform `C30, .5, -C30, .5`) so they lie flat.
- Minimums at 1280×720: tags 22 px, dek 20 px, key numbers 54 px.

## Texture and finishing
- **Three-tone faces (essential):** top = base 42% toward white, front (+y) 8% toward white, side (+x) 28% toward violet `rgb(92,88,150)`. Never a gradient on a top face.
- **Side-face falloff:** a vertical wash on both side faces, +13% white at the top fading to clear by 40%, then 10% violet at the floor.
- **Contact shadow (essential):** where a box meets the floor, three stacked strokes along its near footprint (12, 6 and 3 px at 7%, 10% and 14% violet) seat it on the ground.
- **Long cast shadows (essential):** each footprint is swept 1.1 × height along +x and 0.12 × height along +y, merged in one layer and clipped to the floor, at 16%. Shadows always fall to the lower right.
- **Tile drop shadow:** the whole slab offset and blurred (half a unit) at 14%, so the tile floats.
- **Edges:** 1 px lines (base 75% toward white) on the near rims; a 1.5 px white rim on the floor's front edges.

## Shape language and layout
- **True isometric:** every object is a box, a cylinder or a flat sticker in a face plane, drawn back to front (sorted by x + y).
- **Components:** buildings with window bands, screens on front faces, round-crowned trees, tiny people for scale; **white pill tags** (1.75 × font size tall, full radius, violet shadow blur 14, optional dot); **number cards**; **curved connectors** (quadratic, dashed 6/6, 2 px navy, filled head).
- **Layout:** one long floor the camera glides along, one zone per idea, each zone softly tinted on the floor (peach `rgba(255,214,196,.35)` or mint `rgba(205,240,224,.45)`) with a painted label. The title is top left at (72, 80); keep the tile in the middle 75% of the frame.

## Motion grammar
- **Enter:** the tile rises 110 px into place over 1.1 s (ease-out) while fading in over 0.45 s. Objects **pop up** from the floor with a back ease over 0.5 s, staggered about 0.15 s, so they overshoot slightly and settle.
- **Transition:** the camera glides to the next zone in 0.8–1.2 s (ease-in-out), holding 1.8–3.4 s, with a slow push-in (scale 0.955 → 1 over 5 s) and a gentle bob of ±3 px (`sin(1.2t)`).
- **Emphasis:** tags pop with a back ease over 0.3 s; connectors draw on over 0.4–0.9 s. A wrong state gets a 25% coral full-frame flash for 0.2 s, a 0.4 s shake and a coral ring that draws in 0.45 s and then pulses. The key number swells 18% over 0.35 s as a coral ring expands from 80 to 140 px and fades over 0.6 s.
- **Ambient life:** LEDs blink, fans turn, belts slide (about 2 units/s), people stroll. Keep it small.
- **Exit:** tags scale out; zones stay built.
- **Never moves:** the projection angle (no camera rotation), the light (shadows always fall to the lower right), the floor grid.

## Data and diagrams
- **Bars:** isometric prisms (about 0.5 × 0.6 units) on a low lilac plinth, growing over 0.35 s each (ease-out) and staggered 0.22 s; colours step from periwinkle toward mint; the bar that matters is coral `#ff8a7a`.
- **Key number:** a white number card riding the newest bar on a thin 1.3 px navy stem with a 3.5 px dot; it turns coral when the final value lands.
- **Process:** objects along one floor joined by curved dashed connectors, with the feedback path in coral (dashes 7/5, 2.5 px). Verdict badges are 19 px circles: a mint tick or a coral cross.
- **Labels:** white pills just above what they name; zone names painted on the floor.
- **Keep words low:** one zone = one idea; pills are 1–3 words, at most three on screen; one title, one number card, one takeaway pill of six words or fewer. Detail goes into speaker notes.

## Do / don't
- **Do** keep the 30° projection exact, the light fixed, the pastels soft, and one coral thing per beat.
- **Don't** use black outlines, real perspective, gradients on top faces, saturated primaries, a second accent colour, or text that floats in 3D.
- **Don't** copy a real company's illustration system, mascots, logos, product UI or brand colours; the props are your own generic buildings, screens and racks.
- **Don't** use the clichés: a cloud icon floating over a server rack, a rocket launch, glowing circuit lines, or a crowd of identical tiny people.

## Apply to my topic
"Build **<topic>** as a motion deck in the Dimensional: Isometric Pastel style (`styles/dimensional/isometric-pastel.md`). Storyboard first: one zone of the floating floor per idea, naming the objects that pop up and the single coral thing in each beat."
