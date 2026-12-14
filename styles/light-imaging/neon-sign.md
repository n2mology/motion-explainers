# Light Imaging: Neon Sign

## The look
Hand-bent glass neon on an old brick wall after rain. Each tube has a white-hot core inside a saturated colour body and a wide halo. The signs are the only light: they tint the bricks around them and smear down into the wet pavement. Unlit glass, painted-out jumps and the strike stutter make it a real object, not a glow effect.

**Use it for** nightlife, hospitality, music and events, city and street culture, retail and openings, and any talk that wants warmth, mood and a bit of grit. **Avoid it for** formal reports, dense data, medical or legal settings, daytime and outdoor imagery, and audiences on poor projectors where dark walls go muddy.

## Palette
| Role | Hex / value |
|---|---|
| Tube: pink (headline, highlight) | `#FF46A5` |
| Tube: cyan (axes, labels, structure) | `#46E4FF` |
| Tube: warm amber (numbers, arrows) | `#FFBE46` |
| Tube: violet (frames, context series) | `#AF6EFF` |
| Tube: red (wrong, emphasis ring) | `#FF3024` |
| Tube: green (right, rarely) | `#5AFF78` |
| Hot core | the tube colour mixed 82% toward white (85% for lettering) |
| Unlit glass | `#2C2430` |
| Painted-out blockout | `#0D0B0E` |
| Wall in darkness (ambient light) | `#1E2234`, multiplied over the bricks |
| Bricks, in full light | six clay tones `rgb(230,106,76)` `(200,90,66)` `(245,130,92)` `(180,96,78)` `(220,120,90)` `(140,76,62)`; mortar `rgb(190,182,172)` at about 50% |
| Pavement | `#2E3038` curb lip → `#17181E` → `#0B0B0F` |

Use 2–3 tube colours per sign. Pink and cyan are the default pair; amber carries the number.

## Typography
- **Script headline (the hand-bent look):** `400 110–160px "Segoe Print", "Ink Free", cursive`, filled and stroked at 3px.
- **Sans lettering (labels, kickers):** `400 30–82px "Century Gothic", "Segoe UI", Tahoma, sans-serif`, stroked at 2.2–4.5px so thin letters read as tubes.
- **Key numbers:** the script face at 150px or more.
- Minimum sizes at 1280×720: headline 74px, labels 30px. Lettering at 80px or more gets a thicker eroded core (5px instead of 2px), so fat strokes keep a thin hot line, not a white blob.

## Texture and finishing
All passes run on every frame; the first four are essential.
- **Tube build:** unlit glass first (always visible), then the colour body, then a white-hot core at 36% of the tube width. For lettering, the core is the glyph eroded by 2 or 5px.
- **Halos:** three additive blurs of the colour layer: 60px at 55% (saturate 1.6), 18px at 75% (1.8), 5px at 60% (2.2). Extra saturation keeps the rim deep-coloured around a thin hot core.
- **Light on the wall:** the bricks are built in full light, then multiplied by a 1/8-resolution light map: ambient `#1E2234` plus the tube colours blurred 10px (twice) and 3px. The wall is only as bright as the signs make it.
- **Wet pavement (below y=600):** the colour layer is mirrored and squashed to 30% in 2px rows that shiver sideways (`sin(y·0.35 + 6t)`, growing with distance), added at 50%.
- **Contact shadow:** the glass layer blurred 4px, offset (5, 9), multiplied at 60%: tubes stand about 4cm off the wall.
- **Vignette** `rgb(4,2,10)` to 55%, and **colour grain** at 4.5%, re-seeded 24 times a second.

## Shape language and layout
- **Line quality:** one continuous bent tube, 5–7px, round caps and joins, corners radius 14 or more. Glass cannot make a sharp corner or a filled area.
- **Hardware:** painted-out blockout runs dipping under the baseline between words, electrode housings where a run enters the wall, small clips on long runs. They sell the object.
- **Components:** a violet rounded frame (radius 14) for an item; a speech-bubble tube; a ring tube (ellipse) for emphasis; small knob dials (a circle plus an amber pointer) for settings.
- **Layout:** one sign per wall section (1280px wide). Keep everything above the curb at y=600 with a 60–100px margin; the bottom 120px is pavement and reflection. Dark brick is the negative space.

## Motion grammar
- **Ignite (enter):** a contactor click, then the tube stutters on/off on a 40-slots-per-second hash for 0.3s (0.35 for a headline) and latches. Script headlines light **letter by letter**, 0.04–0.09s apart. Frames light first, then their contents 0.05s later.
- **One failing letter:** after the headline latches, one letter keeps dropping to 30% at random (about 14 changes a second).
- **Arrows:** segmented chase-light tubes (10–14 segments) that light toward the target as progress passes each one, with a running chase (about 14 segments/s); the 22px arrowhead latches when the arrow completes.
- **Transition:** the camera **whip-pans 1280px along the wall** to the next sign (0.6–0.8s, cubic ease-in-out). The wall and pavement pan with it.
- **Emphasis:** blink the key tube at 5Hz (between full and 20%) for 0.5s, then a ring tube ignites around it (0.35s). Wrong is a red X blinking at 3.5Hz, then holding.
- **Counters:** neon digits re-light (each change is a new strike) and are throttled to about 11 a second.
- **Exit:** tubes cut out (no fade), or the camera pans away.
- **Never moves:** the signs themselves. Glass does not slide, scale or rotate; only light and the camera change. The reflection always shivers.

## Data and diagrams
- **Charts are bent tube:** cyan axes with an electrode at each end and clips along them; bars as rounded tube outlines (violet context, amber for the one that matters); a line chart as one amber tube with small pink ring markers every second point.
- **Key number:** big script digits in amber, a cyan sans label under it, a ring tube around it when it lands.
- **Process:** frames joined by chase arrows; the active step lights, the rest stay as unlit glass. A loop back is a long red chase arrow.
- **Keep words low:** a sign holds one script phrase (2–3 words) and at most two sans labels (1–3 words each). One sign per wall section; the explanation goes in speaker notes.

## Do / don't
- **Do** show unlit glass and hardware, let the wall take the colour, and strike tubes on with a stutter.
- **Don't** fill shapes, fade neon in smoothly, use more than three tube colours in one sign, or make sharp corners.
- **Don't** copy real signs: no drinks or beer brands, no famous venue or city signs, no logos. Write your own words and draw your own icons.
- **Clichés to avoid:** "good vibes only" lettering, flamingos and palm trees, a pink heart on every slide, and a flickering "OPEN" sign as the only idea.

## Apply to my topic
"Build **<topic>** as a motion deck in the Light Imaging: Neon Sign style (`styles/light-imaging/neon-sign.md`). Storyboard first: one sign per wall section, naming the tubes that strike, in what order, and which letter fails."
