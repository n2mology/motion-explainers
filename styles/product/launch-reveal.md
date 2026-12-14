# Product: Launch Reveal

## The look
A keynote product film. One glossy hero object floats on a near-black stage, lit like a studio shot: rim light first, then a soft key, a specular highlight gliding across its glass top, a glowing edge ring and a floor reflection. Huge tight-tracked headlines arrive word by word, one gradient number glows, and hairline callouts draw out to spec labels. Calm, premium, confident.

**Use it for** launches and unveilings (a product, a feature, a project, a new team or service), internal announcements, before/after results and any story built around one object and one hero number. **Avoid it for** multi-series data, academic or teaching material, long arguments, playful or children's content, and topics with no object to light.

## Palette
| Role | Hex |
|---|---|
| Stage | `#030304`; key pool `rgba(44,47,60,.9)` → `rgba(20,21,28,.8)` → clear; floor pool `rgba(70,74,92,.42)` |
| Ink / secondary / dim | `#F5F5F7` / `#A1A1A6` / `#6E6E73` |
| Hero gradient (headline accent, key number, chart line, edge ring) | violet `#B69CFF` → fuchsia `#E879F9` → orange `#FF9A4D` |
| Cool gradient (counters, data flowing in) | `#5EEAD4` → `#38BDF8` → `#6D7CFF` |
| Correct | `#7CF0B8` → `#2DD4BF` |
| Wrong (strike, X) | `#FF453A` |
| Object | glass top `#1D2028` → `#08090C`; metal side in neutral blue-greys, bright at the top band, dark horizon mid, soft floor bounce |
| White stage (final reveal) | `#E4E4E9` under a radial `#FFFFFF` → `#F4F4F7` → `#DCDCE2`; ink `#1D1D1F`, secondary `#86868B` |

Cool near-neutral greys, one system-style red and the soft violet-to-orange gradient on near-black are the signature of the keynote genre; keep them.

## Typography
- One family, tight: `"Segoe UI", Arial, sans-serif`, weight 800 for display, letter-spacing −3.5% at 40px and above.
- **Headline:** 800, 88–108px, centred or left, 2–4 words. **Kicker:** 600, 26px, in the hero gradient.
- **Key number:** 800, 160–200px, hero gradient with a soft glow. **Counter:** 800, 80px, cool gradient.
- **Callout label:** 600, 28px ink; **spec line:** 400, 21px secondary. **Axis notes:** 400, 28px.
- Minimum 21px. Never more than one line under a callout.

## Texture and finishing
- **Studio light (essential):** the stage is lit only where the object is: a key pool above it and an elliptical floor pool, both scaled by the key level, plus a contact shadow under the object.
- **Object shading (essential):** a dark glass top with a softbox reflection (white 0.16 → 0.035 → 0) and a narrow specular band (peak 0.42) that sweeps diagonally across it; a polished side wall with horizontal bands (×1.32, 1.05, 0.62, 0.82, 0.42), lit from the left; a 1.5px rim-lit chamfer.
- **Floor reflection (essential):** the object mirrored at 45% of the key level, fading out over 0.75 of its half-width.
- **Edge ring:** a 2.2px conic gradient line inset on the top, with a 16px violet glow that flares each time something arrives.
- **Finish:** a 0.55 vignette and 6% soft-light grain re-seeded 24 times a second (4% on the white stage). Optional: a few faint coloured bokeh discs (alpha under 0.05).

## Shape language and layout
- Hairlines, not boxes: callouts are 1px white lines at 0.7 alpha from a 3.6px anchor dot (with a ring that grows to 11px) via one elbow to a label. Arrows are 1.2–1.6px with open 10px heads.
- No cards, panels or icons: the object is the only solid thing on screen.
- **Layout:** object low-centre or to one side on the floor line (y ≈ 520–600); headline in the top band; key number bottom-left or beside the object; callouts at the object's height. Margins 56px+. Empty dark space is the point.

## Motion grammar
- **Enter:** the rim light finds the object (0.9s), then the key fades up (1.2s, smoothstep). The ring ignites (0.5s) with a flare that decays at 5/s. The specular sweep crosses the top in about 1.8s. Headline words arrive 0.25s apart, each a 0.6s focus-pull from a 10px blur with a 0.28em rise (cubic ease-out).
- **Transition:** one continuous camera. Moves of 0.75–1.1s (cubic ease-in-out) orbit and push between beats; holds keep orbiting a few degrees, and the object bobs gently. A headline can shrink into a corner header over 0.75s.
- **Emphasis:** callouts draw on over 0.9s (dot, line, then label sliding 10px), staggered 0.35s. The key number counts up, then locks: +5% scale over 0.5s, the glow blooms (+60 blur) and decays, and a 180px white gleam crosses it in 0.5s. Wrong: a 7px red strike through the word (0.25s) and a circled X. Right: the word refills in the green gradient with a green check disc.
- **Exit / finale:** a bright light-sweep wipe (0.45s) crosses the frame to a white stage, where the tagline arrives word by word, 0.17s apart.
- **Never moves:** set type (except the header shrink) and the stage. No bounces, spins, flips, cuts or lens flares.

## Data and diagrams
- **Line chart:** a 3px line in the hero gradient with a 14px glow, a fuchsia wash below (0.22 → 0), a 1px baseline at 0.18 white, a glowing tip dot. No gridlines, no axis numbers: label the start value and a single "→" axis note.
- **Key number** beside the chart, 200px, counting with the line and locking at the end.
- **Counters** in the cool gradient with a blue glow, one word under them.
- **Process:** numbered callout labels (`01 Plan`, `02 Build`, `03 Ship`) attached to parts of the object or to hairline arrows between the object and a word; an orange-red return arrow with a small comet head for feedback.
- **Keep words low:** headline 2–4 words, at most 3 callouts on screen, each a 1–3 word label plus a 4-word spec line, one number per beat. Everything else is spoken.

## Do / don't
- **Do** light one object, keep the stage dark and empty, reveal one word at a time, and give the single number all the glow.
- **Don't** imitate a real company's keynote: no logos or wordmarks, real product names, replicas of a real device (no recognisable phones, laptops or watches) or its catchphrases. Invent your own object; evoke the genre.
- **Don't** add boxes, icons, bullet lists, stock photos or a second accent gradient on the same slide.
- **Clichés to avoid:** "Introducing" on every slide, a run of three one-word sentences on every slide, "revolutionary", lens flares and endless 360° turntable spins.

## Apply to my topic
"Build **<topic>** as a motion deck in the Product: Launch Reveal style (`styles/product/launch-reveal.md`). Storyboard first: name the one hero object and the one number, then plan the camera move and the 2–4 word headline for each beat."
