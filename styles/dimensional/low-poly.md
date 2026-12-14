# Dimensional: Low Poly

## The look
Faceted low-poly 3D: a triangulated valley of flat-shaded faces under a dusk-to-dawn gradient sky, with cone trees, a faceted sun, warm atmospheric fog and props carved from a handful of polygons. The camera flies through one landscape and each idea stands somewhere in it: cinematic, crafted, a journey.

**Use it for** journeys and roadmaps, strategy over time, geography and climate, launches and keynote openers. **Avoid it for** dense data, precise diagrams, text-heavy slides, clinical or legal settings, and anything that must look like a real place.

## Palette
| Role | Value |
|---|---|
| Sky, top 62% of the frame (0 → 38% → 70% → 100%) | `#1b2350` → `#4d3f84` → `#c06a93` → `#ffb08a`; 90 faint stars in the top 160 px |
| Sun (14 wedges, radius 50) and its glow | `#ffd49a` to `#fff4d8` by wedge angle; glow `rgba(255,214,160,.5)` out to 320 px |
| Terrain by height | sand `rgb(214,196,150)` at the waterline → grass `rgb(86,160,112)` → `rgb(60,128,96)` → grey `rgb(110,112,120)` → rock `rgb(118,110,128)` → snow `rgb(244,238,248)`; steep faces 60% toward cliff `rgb(124,112,124)` |
| Water, trees | `rgb(96,120,190)`; tree greens `rgb(40,110,90)` to `rgb(70,140,100)`, the upper cone 25% lighter |
| Light | sun `rgb(255,226,190)` from the back right and high; ambient `rgb(104,98,150)`; cool front fill `rgb(176,186,255)` at 45% for props (so faces turned from the sun still read) |
| Fog (by depth, cooler with height) | `rgb(236,160,150)` → `rgb(180,140,190)` |
| **Accent, one per scene** | coral `#ff7060` (the hero object, the key number tag), with peach `#ffb08a` as its partner |
| Labels | cream tag `#fff6f0`, ink `#2a1f4f`; right `#3ccf9a`, wrong `#ff5a4a` |
| Chart pillars | periwinkle `rgb(150,170,250)` stepping to mint `rgb(110,225,190)`; the hero pillar coral `rgb(255,120,100)` |

## Typography
- One family: `"Bahnschrift", "Segoe UI", Arial, sans-serif` (a geometric, slightly technical sans).
- **Title:** `700 54px` white, top left at (72, 110), underlined by an angled two-tone bar: a 128 px coral parallelogram and a 36 px peach one, 8 px tall. A kicker above it at `400 20px` white 75%.
- **Tags:** `700 28px` ink on cream cut-corner tags. **Key numbers:** `700 66–70px` white on a coral tag. **Takeaway:** `700 46px` on a wide cream tag, bottom centre.
- Minimums at 1280×720: headline 44 px, labels 28 px, key numbers 64 px.

## Texture and finishing
- **Flat per-face shading (essential):** each triangle gets one colour: base × (ambient × 0.85 + sun × Lambert × 0.95). No smoothing, no gradients across faces, no textures.
- **Depth fog (essential):** mix toward the fog colour by `smooth(40, 260, depth)^1.15 × 0.9`, cooler on high peaks. This is what gives the valley its air and its layered ridges.
- **Jittered triangulation (essential):** a 4.4-unit grid whose vertices are jittered by ±38%, with alternating diagonals, so facets vary in size and never look like a mesh grid.
- **Seams:** every face is stroked with a 0.9 px line of its own colour. No grain or vignette.

## Shape language and layout
- **Everything is a few triangles.** Trees are two stacked 5-sided cones; pillars are 5- to 7-sided prisms; a gem-like hero object is a subdivided icosahedron (each face split into four, midpoints pulled in to 93%) with a lighter 1–2 px edge stroke and a specular glint.
- **Camera:** perspective, focal length 760 px, low pitch (0.13–0.3 rad), flying through one valley. The sun is fixed far away in world space, so it parallaxes as the camera moves.
- **Labels:** **cut-corner tags** (two opposite corners cut at 32% of the height, a lit upper facet at 50% toward white, a hard 4 px offset shadow `rgba(40,20,70,.35)`). **Ribbon arrows:** a curve sampled into 7 straight segments, each split along its length into a lit half (30% toward white) and a shaded half (25% toward `rgb(40,20,70)`), 12 px wide, with a two-tone arrowhead. **Verdict badges:** a 24 px hexagon in mint or red.
- **Layout:** sky in the top third, the valley leading to the vanishing point, the hero on a plateau just off centre.

## Motion grammar
- **Enter (the signature):** facets **flip in** from the camera out to the horizon. Each triangle scales up from its screen centroid over 0.38 s (ease-out), starting at `0.05 + depth/175 × 1.3 s` plus up to 0.22 s of jitter, flashing warm white (`rgb(255,236,226)`, 70% → 0) as it lands. Trees follow 0.35 s later.
- **Transition:** a continuous camera flight: moves of 1–1.4 s (ease-in-out) between holds of 2.8–3.3 s.
- **Emphasis:** tags pop with a back ease over 0.3 s; pillars grow over 0.4 s (ease-out), staggered 0.2 s. A hero object spins slowly (about 0.45 rad/s) and bobs. A wrong state shakes the sign for 0.4 s and flushes the hero object coral. The key number swells by 20% over 0.35 s.
- **Exit:** tags shrink away; props sink back into the ground over about 0.6 s.
- **Never moves:** the terrain once built, the light direction, the horizon line. No camera roll, no fades between scenes, no smooth-shaded morphing.

## Data and diagrams
- **Pillar chart:** faceted prisms on a flat plateau, growing one after another; colour steps from periwinkle toward mint, the pillar that matters is coral. A key-number tag rides the top of the newest pillar.
- **Counts:** a totem of stacked hexagonal rings, alternating peach and pale blue, that grows as the number climbs.
- **Process:** places along the valley, joined by two-tone ribbon arrows; feedback travels as a coral arrow. A verdict appears as a hexagon badge.
- **Keep words low:** one place in the valley = one idea. Tags are 1–3 words, at most three on screen; one headline, one key number, one takeaway of six words or fewer. Put the rest in speaker notes.

## Do / don't
- **Do** keep every face flat, let fog layer the distance, fly the camera rather than cutting, and give each scene one coral hero.
- **Don't** smooth-shade, add outlines, texture faces, use facets so small they turn to mush, or let text float on the terrain without a tag.
- **Don't** copy a real game's, film's or brand's landscape art, characters, logo or exact palette; build your own valley and props.
- **Don't** use the clichés: a rocket launch as the default "growth" image, a lone mountain with a flag on the summit, or a fox mascot.

## Apply to my topic
"Build **<topic>** as a motion deck in the Dimensional: Low Poly style (`styles/dimensional/low-poly.md`). Storyboard first: one camera flight through a single faceted valley, naming the place, the coral hero object and the camera move for each beat."
