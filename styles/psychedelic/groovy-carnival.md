# Psychedelic: Groovy Carnival

## The look
Late-1960s concert-poster psychedelia: full-strength litho inks in vibrating complementary pairs, liquid ring bands that slowly churn, flame-tongue sunbursts, mirror-symmetric flowers, and bulbous melting lettering on worn poster stock. Loud, joyful and hypnotic: a carnival for the eyes.

**Use it for** music, festivals and events, creative or culture talks, celebrations and launches with a party mood, retrospectives of an era, and short punchy openers or section breaks. **Avoid it for** dense information, accessibility-critical audiences (it is low-contrast in places and busy), sober corporate, medical or financial content, and long talks: the energy tires an audience after a few minutes.

## Palette
| Ink | Hex | Use |
|---|---|---|
| Magenta | `#FF1A8C` | ring bands, key series, inlines |
| Acid green | `#A4F01A` | magenta's vibrating partner, "right" tick |
| Orange | `#FF6A00` | sunburst, gradients, accents |
| Electric blue | `#1B3DFF` | orange's partner, offset shadows |
| Purple | `#6D17C8` | key lines in the bands, petals |
| Yellow | `#FFE11A` | lettering fill, sunburst rays |
| Ink | `#22072B` | every outline and key line |
| Cream | `#FBEFD2` | panels, chips, outer ring of lettering |
| Red | `#EC1C24` | wrong / alarm only |
| Pink, white | `#FF9AD5`, `#FFFAF0` | small highlights |

Always pair complementaries so they vibrate: magenta/acid, orange/blue, purple/yellow. The background bands use one pair plus a key line; on the big moment all six inks join.

## Typography
- **Display lettering:** `400 "Cooper Black", "Showcard Gothic", "Arial Black", serif`, 100–138px for headlines, 104–150px for the key number. Built in layers: an offset shadow in a complementary ink (5–8px), a cream outer ring, a 5–8px ink outline, a vertical gradient fill (yellow → orange, or magenta → purple), and a magenta inline.
- Then it is **warped**: drawn in 3px vertical slices displaced by a travelling sine, swollen in the middle (bulge 0.1–0.4), and melted downward with drips while it arrives.
- **Labels:** `400 30–34px "Berlin Sans FB", "Trebuchet MS", sans-serif` in ink, on cream pill chips.
- **Minimums at 1280×720:** headline 90, labels 30, key number 100. Warped lettering needs more size than you think.

## Texture and finishing
- **Liquid ring bands (essential):** rings around a centre, domain-warped by four sine octaves (warp 0.24–0.32, 8–8.5 bands per 360px), drifting outward at 0.55–0.75 bands per second, with a soft edge and an ink or purple key line straddling each band edge. Rendered at half resolution and smoothed.
- **Mis-registration (essential):** every filled shape prints its colour plate a few pixels off (2.5/2 to 7/7px) under the flat plate and its ink line.
- **Worn stock (essential):** a warm paper with fibres multiplied over everything, cream ink-dropout specks at 50% re-rolled 8 times a second, and a plum vignette (`rgba(60,10,40,.3)`).
- Key lines are thick and even: 4–6px on shapes, 3.5px on rays.

## Shape language and layout
- Everything is bulbous and organic: wobbly blobs (7–9 lobes at 3–5%), petals, flame-tongue rays, rounded panels (radius 40), pill chips. No straight hairlines, no sharp corners.
- **Recurring pieces:** a central sunburst (32 rays, long and short alternating, tips curling) behind a cream blob that holds the key number; a mirror-symmetric flower or mandala (12 outer and 12 inner petals); striped ribbon arrows (ink 9px edge, colour core, dashed cream centre) that wiggle; daisies in the corners.
- **Layout:** symmetric and central. Headline arched across the top, the big medallion in the middle or left third, one cream panel for data. Keep a 40px margin.

## Motion grammar
- **Enter:** colour floods out from the centre inside a wobbly blob (ease-out over 1–1.5s) with a 16px ink and 8px orange rim; petals unfurl one by one (back ease); chips and panels pop with a back ease in 0.25–0.35s.
- **Lettering melts in:** over 1.0–1.3s the melt goes 1 → 0 and the wave amplitude 30+ → 4px; afterwards it keeps a gentle wave (3–7px).
- **Always on:** the bands churn, the sunburst turns slowly (0.05 rad/s), petals breathe.
- **Transitions (0.5–0.7s):** a **kaleidoscope rotation** (10 mirrored wedges with ink seams, ±1.2 rad, zoom up to 1.45×); a **liquid melt** where the next poster pours down with drip tongues and a 20px ink / 9px magenta / 3px yellow edge; or an **iris ripple** of wobbly concentric rims opening from the centre.
- **Emphasis:** the bands fold into a 10–12-way mandala (0.6s); the sunburst bursts to 1.5× and every ink joins; a "wrong" moment makes inks clash and jitter (±7px).
- **Photosensitivity:** swap full-screen palettes no faster than 3 times a second and for under 1 second.
- **Never moves:** the paper texture and the vignette.

## Data and diagrams
- **Charts** live on a cream rounded panel with a 7px offset shadow plate. Bars are fat with rounded tops, each a different ink, 4px ink outline. Lines are a 13px ink stroke under a 6px magenta stroke, with ink-ringed coloured beads at the points; area fills run acid → yellow with magenta diagonal stripes.
- **Key number:** lettering in a cream blob at the centre of a sunburst. The share of rays lit can *be* the gauge (61% lit → all lit at the peak).
- **Process diagrams:** striped ribbon arrows that wiggle (4–7px, 2–4 waves) with flame-shaped heads, joining medallions; steps named in cream pill chips, the active chip ringed in its ink.
- **Right / wrong:** a fat acid tick and a red cross, both with ink edges.
- **Keep words low:** one melting headline of 3 words or fewer per scene, one word per chip, at most two chips on screen per beat, and one number. Warped type is slow to read, so everything else goes into speaker notes.

## Do / don't
- **Do** use complementary pairs, ink every edge, keep layouts symmetric, and give the big moment all six inks.
- **Don't** reference real bands, venues, festivals, poster artists, dates or record labels, or copy a famous poster's lettering or composition. Evoke the era with your own words.
- **Don't** use thin type, grey, photographs, drop-shadow blur, or flat empty backgrounds.
- **Clichés to avoid:** peace signs, mushrooms, lava lamps and tie-dye as decoration; "far out" captions.

## Apply to my topic
"Build **<topic>** as a motion deck in the Psychedelic: Groovy Carnival style (`styles/psychedelic/groovy-carnival.md`). Storyboard first: for each scene, name the ink pair, the one melting word or number, and the transition."
