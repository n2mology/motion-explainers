# Cosmic: Deep Space

## The look
Deep-space illustration crossed with an engraved celestial atlas. A winding river of nebula in violet, rose, teal and gold, cut by dark dust lanes, crosses a twinkling starfield with a lit planet, a diffraction-spiked key star and the odd comet. Over the top, hairline gold and pale-cyan chart work engraves itself: dotted orbits with small arrowheads, degree rings, ring markers and tracked small-caps serif labels. Vast, calm and wondrous, but precise.

**Use it for** big-picture strategy and vision talks, systems with parts that orbit or depend on a centre, timelines and journeys, exploration and discovery, science outreach, and any "map of the territory" story. **Avoid it for** dense tables or many-series data, bright-room projection, playful children's content, and anything that must feel down-to-earth or urgent.

## Palette
| Role | Hex |
|---|---|
| Void / sky base | `#03040B`, with the sky lifting slightly to deep blue-violet in the middle band |
| Nebula gas | violet `#6232B2` → rose `#DE467C`, teal wisps `#1496A5`, amber cores `#F2B660`; dust lanes cut it to 15% |
| Chart line work and labels | gold `#E6C680` (main), cyan `#A0E2EC` (second series, notes) |
| Emphasis / the hit | bright gold `#FFE2A8` |
| Titles, italic notes | cream `#F8F0E0` |
| Wrong | red `#FF564A` |
| Star tints | warm white, pale blue, peach, ice and pink, all near-white |
| Planet (optional) | bands of cream, tan, rust and mauve; a blue-white atmospheric rim `rgb(110,190,240)` |

Colour belongs to the sky. The chart is only gold and cyan, so it always reads as an overlay.

## Typography
- **Labels:** `600 24–36px Garamond, "Book Antiqua", Georgia, serif`, uppercase, tracked +0.16em (kickers +0.22em at 18px), gold or cyan.
- **Notes:** `italic 400 18–34px "Palatino Linotype", Georgia, serif` in cream, under a label.
- **Titles and numbers:** `700 60–116px "Century Gothic", "Segoe UI", sans-serif` in cream; the key number turns bright gold.
- Every label carries a dark halo (shadow blur 14 and a 0.6 dark stroke) so it reads over nebula.
- Minimum 20px for readable labels; degree numerals (16px) are decoration.

## Texture and finishing
- **Nebula (essential):** a cached domain-warped fbm texture: gas in a diagonal river (Gaussian band, sigma 0.17), brighter where thickest, with teal wisps, gold cores and dust lanes. Draw it at about 3× its pixel size.
- **Starfield (essential):** about 620 mid stars twinkling (0.62 + 0.38 sin) and 60 near stars with additive glow sprites; parallax 0.12 for the nebula, 0.3 mid, 0.6 near. A baked layer of faint far stars along the river adds depth.
- **Key star:** three stacked glows, eight diffraction spikes (four long ×9, four short ×3.4) and a faint halo ring, additive.
- **Vignette (essential):** 0.55 toward `rgb(1,2,8)`.
- **Optional bodies:** a per-pixel ringed planet (lit bands, a storm oval, warm terminator, ring shadow, blue rim scattering), cratered moons, and comets with a curved dust fan and a straight blue ion tail.

## Shape language and layout
- Engraving, not illustration: 1–1.3px gold or cyan hairlines, rounded caps. Dotted orbits are 1.25px dots every 7px with three open chevrons showing direction; the far half hides behind the body it circles.
- **Degree ring:** a double rim with ticks of 4, 8 and 13px every 2, 10 and 30°, and numerals every 30°. **Ring marker:** a circle, a centre dot and four outward ticks. **Leader:** a solid hairline from a marker to its label.
- **Graduated rules** sit under titles and numbers (ticks every 10px, long every 50px).
- **Layout:** a title cartouche top-left at x ≈ 72 (kicker, title, graduated rule); the main body right of centre with its rings; labels clear of the brightest gas. Margins 64px.

## Motion grammar
- **Enter:** the sky fades up over 0.8s while the camera drifts (6–8px/s) and pushes in (zoom 0.62 → 1 over about 2.9s, ease-in-out). The key star flares (0.8s), the body lights (1s). Then the chart engraves: the degree ring sweeps round (1.7s), orbits dot on (1.2–1.5s, staggered 0.3s), leaders draw (0.35s, ease-out), then markers and labels land (0.35s). Title letters reveal one by one over 0.8s, rising 10px.
- **Transition:** a warp (0.4s in with ease-in, zooming 3.2× into the body; stars streak radially, the nebula smears, a brief flash; 0.45s out), or a camera tilt (a 720px vertical pan over 0.7s, ease-in-out) to the next chart plate.
- **Emphasis:** a stellar flare on the key point (spikes swell, glow decays), its marker ring grows 22 → 52px, and a thin shock ring expands at 260px/s while fading. The number brightens to gold with an additive glow. Wrong: the target turns red with a red ring and cross, plus a 5% punch-in.
- **Exit:** recede (scale −10%, fade) behind a darkened centre for the takeaway.
- **Always alive:** twinkle, drift, dots crawling along orbits (9–10px/s). **Never moves:** landed labels, graduations, the title once set. No spinning text or glitter.

## Data and diagrams
- **Charts are atlas plates:** curved meridians and parallels as the grid (cyan, 0.16), graduated gold axes with values in caps.
- **The series is a constellation:** one star per value (growing brighter along the run), joined by gold lines that stop 7px short of each star, with a dotted cyan trend arc behind. The first point gets a cyan marker and its value; the last flares.
- **Key number:** the big figure face over a graduated sextant scale with a small pointer triangle that slides as it counts (use a log scale for large counts).
- **Process:** bodies or stars joined by solid chart beams with chevrons; a curved return path carries feedback; a wrong step turns red.
- **Keep words low:** one plate per idea, at most 4 labels, each 1–3 words in caps with an optional italic note of 5 words or fewer. Title 3–5 words. The rest goes in speaker notes.

## Do / don't
- **Do** keep colour in the sky and precision in the chart, let everything drift slightly, and land labels only after their line has drawn.
- **Don't** fill shapes on the chart layer, use more than gold and cyan for line work, or set labels without the dark halo.
- **Don't** borrow trade dress from space films, TV or games (title crawls, ship silhouettes, logos), from space agencies (insignia, mission patches) or from any brand. Evoke the genre; use invented names on the chart.
- **Clichés to avoid:** a lens flare on everything, rainbow nebula soup with no dark space, constellations of literal icons, and countdown text.

## Apply to my topic
"Build **<topic>** as a motion deck in the Cosmic: Deep Space style (`styles/cosmic/deep-space.md`). Storyboard first: cast each idea as a body, orbit or constellation on one chart plate, and name the label each one lands."
