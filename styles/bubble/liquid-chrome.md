# Bubble: Liquid Chrome

## The look
Millennium-futurist liquid chrome on a pearly lilac sky: inflated chrome bubble letters, a living mercury blob, soap bubbles with thin-film rims, starburst glints and milky frosted pills. The chrome really reflects a little world (pale sky, two softboxes, a dark horizon line, a lilac floor), and those reflections keep sliding. It feels glossy, optimistic and playful.

**Use it for** launches and announcements, youth, music, fashion, beauty and lifestyle topics, "the future of..." talks, playful product tours and keynote openers with one big word or number. **Avoid it for** serious, technical or data-dense talks, anything needing many readable lines, sombre subjects, and corporate audiences who will read the gloss as a joke.

## Palette
| Role | Hex |
|---|---|
| Backdrop diagonal | pearl `#EEF3FF` → ice `#CFDCFF` → lilac `#C6B6F4`; glows of white 0.7, lilac `rgba(190,160,255,.45)`, sky `rgba(160,230,255,.5)`; 32px grid `rgba(120,110,200,.08)` |
| What the chrome reflects | sky `#F4F8FF` → `#7FA8F5`, white softboxes, horizon band `#1A1D45`, floor `#CBB8FF` → `#5A4A9A` |
| Thin-film iridescence | `#7FF3FF`, `#C9A6FF`, `#FF9EE6`, `#B8F7FF` |
| Ink (labels) / secondary | `#2C2A6B` / `#4B3FA8` |
| Chrome drop shadow / rim | `#5A3FA8` at 0.55 / `#3B2F8F` at 0.6 |
| Accent gradient (ribbons, active pills, bars, chart lines) | cyan `#9FF0FF` → violet `#C4A6FF` → pink `#FF9BE3` |
| Right / wrong badges | `#2FD39A` / `#FF3D6E`, as glossy spheres |
| Soap-bubble rim | conic `#7FF3FF`, `#B28CFF`, `#FF8FE0`, `#FFE28F`, `#8FFFC8` |

## Typography
- **Chrome bubble letters:** `700 "Berlin Sans FB", "Arial Black", sans-serif`, 110–170px, letter-spaced 12px, then inflated and env-mapped. Never below 96px: smaller chrome turns to soup. One word or one number per slide.
- **Labels and pills:** `700 24–34px Bahnschrift, "Segoe UI", sans-serif` in ink. **Tracked caps captions:** Bahnschrift 600, 16–22px, letter-spacing 3–6px.
- Minimum 18px for any readable label. Never set sentences in chrome.

## Texture and finishing
- **Env-mapped chrome (essential):** every chrome pixel reflects the view ray about its normal. The ray's elevation picks sky, softboxes, the dark horizon band or the lilac floor; a sharp specular sun (power 90) adds the hot glints.
- **Thin film (essential):** iridescent colours blend in at 0.18 + 0.45 × the grazing factor, so rims shimmer cyan to pink.
- **Smooth height (essential):** letters are drawn white, blurred (about 3% of the size), box-blurred three times in float, then lifted to height `sqrt(alpha)`, smoothed again. Skip this and the chrome speckles.
- **Lift:** a lilac shadow under letters (blur 12, offset 8/18, 0.55) and a blurred violet floor ellipse under the blob (blur 22–26px, `rgba(90,60,170,.25)`).
- **Life:** the world rotates slowly (`ENV.x = sin(0.7t) × 0.18`) and the film phase drifts (`0.06t`), so reflections slide even on a held frame. Optional 2.5% mono grain.
- Glints use additive light; soap bubbles are nearly clear with a 55% iridescent rim and a white crescent.

## Shape language and layout
- Everything is inflated and round: no corners under 22px, no hairlines except the grid.
- **Milky panels and pills:** white gradient 0.72 → 0.45 → 0.55, a glossy top lip (white 0.8 → 0 over the top 40%, max 60px), a 2px white rim and a 1px lilac outline `rgba(110,100,190,.35)`; shadow `rgba(80,60,160,.25)`, blur 24, offset 10. Radius 22–40; pills fully round. An active pill fills with the accent gradient.
- **Ribbons (arrows):** quadratic swooshes 10–14px wide in the accent gradient, over a soft violet under-stroke 8px wider, with a white highlight line on top and a pink arrowhead outlined in white.
- **The blob** is the recurring character: a metaball cluster of 4–6 balls on one side of the frame. Chrome headline on the other side; panels slide in where needed. Keep 60px margins.

## Motion grammar
- **Enter:** chrome letters inflate one by one with a back (springy) ease, 0.3–0.45s each, staggered 0.05–0.11s. Mercury droplets fly in from 200–400px away, overshoot (back ease, 0.9s) and merge. Pills glide up 26px (0.55s, ease-out). Ribbons draw on in 0.3–0.45s.
- **Transition:** the blob liquid-morphs to its next spot and size (0.5–0.7s, ease-in-out, wobbling harder while it moves) while panels slide out sideways (0.3–0.45s, ease-in) and new ones slide in (0.45s, ease-out). A headline can deflate (0.35s, ease-in) into a small header pill.
- **Emphasis:** a chrome number lands with an iridescent conic ring springing out around it (back ease, 0.35s) and a sparkle burst. Wrong: the panel shakes (decaying ±10px over 0.35s) with a red ring and a glossy red badge.
- **Exit:** panels slide off; the blob drops to a corner.
- **Ambient:** reflections slide, bubbles rise 24–36px/s swaying ±8px, glints twinkle (0.6 + 0.4 sin 3t), the grid drifts 12px/s. **Never moves:** labels once set; no spins or flips of text.

## Data and diagrams
- **Bars:** fat capsule bars in the accent gradient with a white gloss stripe, inside a milky panel; category labels in ink below. Grow them with a back ease, staggered 0.12s.
- **Line charts:** a 9px accent-gradient line over a 16px soft violet under-stroke, a chrome knob riding the tip, 4 gridlines `rgba(80,70,160,.18)`, only the two end values labelled.
- **Key number:** chrome digits 110–170px with a ring and glint, and one small ink label under it. Place chrome numbers over the darker or more saturated part of the stage, or give them a stronger violet under-shadow; light chrome on pale lilac is the weak case. Counters use chrome digits at 96px+, updated in steps.
- **Process:** 3 pills joined by short ribbons (the current step filled with the gradient), and a return ribbon underneath for "repeat".
- **Keep words low:** one chrome word or number per slide, labels of 1–3 words, at most 3 pills in view. Everything else goes in speaker notes.

## Do / don't
- **Do** keep it pale and glossy, let the blob carry continuity between slides, and keep reflections moving.
- **Don't** chrome more than one word, or chrome small text; don't put the chrome on a dark background without retuning the env map.
- **Don't** copy real millennium products or brands: no translucent candy-shell computer or media-player look-alikes, real logos, band or label names, or console start-up screens. Evoke the era, don't quote it.
- **Clichés to avoid:** "2000" or "Y2K" as decoration, loading-bar jokes, orbit-ring wallpaper on every slide, glints on everything (three per frame is plenty).

## Apply to my topic
"Build **<topic>** as a motion deck in the Bubble: Liquid Chrome style (`styles/bubble/liquid-chrome.md`). Storyboard first: pick the one chrome word or number per slide and where the mercury blob moves at each change."
