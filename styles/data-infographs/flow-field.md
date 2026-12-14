# Data Infographs: Flow Field

## The look
Thousands of hairline streamlines traced through a gently turbulent field, parting around one dark, unseen core. The colour is additive, so where streams crowd together they braid into luminous ribbons of teal, ivory, amber and plum on near-black paper. It feels like a long-exposure photograph of a current: calm, scientific, a little hypnotic, captioned in hairline monospace.

**Use it for** flows, forces and systems: how something is routed, diverted, sorted or converges (physics, climate, logistics, markets, migration), and keynote openers that need atmosphere. **Avoid it for** precise comparisons, many-category data, playful or children's content, and slides that must be read in three seconds.

## Palette
| Role | Hex |
|---|---|
| Dark paper, centre → edge (radial) | `#16182A` → `#08090E` |
| Stream gradient, by stream identity (9 stops) | `#123A4A` deep teal, `#1C6F78` teal, `#5FB3A6` sea green, `#CDE3CF` mist, `#F3E6C8` ivory, `#EDBB73` amber, `#DE7A52` coral, `#A8384E` wine, `#5A1E44` plum |
| Core disc (lit from upper-left) | `#1A1C28` → `#0D0E15` → `#06070A`; contact ring `rgba(4,4,8,.75)` |
| Core rim and spark heads | ivory `rgba(243,230,200,.4)`; sparks `rgba(250,240,222,.6)` |
| Caption ink | `#ECE4D2` at 0.95 (titles), 0.88 (labels), 0.7 (secondary), 0.45 (source line), 0.35 (inactive steps) |
| Two categories, when the story needs them | sea green `#5FB3A6` vs coral `#DE7A52` (also the "wrong way" counter-current) |
| Scrim behind text on dense braids | `rgba(8,9,14,0.65)`, as a soft radial or panel |

Lines are coloured by *which stream they are* (their stream-function value), never at random, so the gradient bands across the frame in coherent ribbons. Each stroke is only 0.12 alpha; brightness comes from overlap.

## Typography
- **One monospaced family for everything:** `Consolas, "Lucida Console", "Courier New", monospace`.
- **Title:** `700 30px`, all caps, tracked +3px (hook: 60px, tracked +5px).
- **Labels attached to things:** `700 26–32px`. **Secondary line:** `400 22–28px` at 0.6–0.7 alpha.
- **Key numbers:** `700 74–88px`, ivory 0.95, with a 24–28px `400` label above.
- **Source line / plate number:** `700 13px`, all caps, tracked +3.2px, 0.45 alpha. This is the only text allowed below 22px.

## Texture and finishing
- **Additive hairlines (essential):** 0.7px strokes at 0.12 alpha, composited `'lighter'`; about 4,600 seeds, each traced up to 130 steps of 2.4px both ways. Uneven seeding makes dense braids with quiet gaps.
- **Bloom (essential):** the hairline layer at quarter size, `blur(3px)`, added back at 0.6 alpha under the sharp layer.
- **Film grain (essential):** monochrome noise at 3.5% (±4.5 levels), reseeded 12 times a second so it shimmers rather than crawls.
- **The core:** a lensing void, not a sticker: dark contact ring, disc lit from the upper-left, 13% ivory rim light, 0.8px ivory rim.
- **Sparks:** bright heads with 22-step fading tails on about one stream in 23, riding at 60–120 px/s and pausing off-path between passes.

## Shape language and layout
- Everything is a curve; there are no boxes, borders, icons or rounded panels. Leaders are straight 1px ivory lines at 0.6 alpha ending in a 2px open circle on the thing they label.
- **The core** sits off-centre at about 42% across, 48–50% down, radius 92px (112px for a hero still). The flow runs left to right and parts around it; small vortices may sit downstream.
- **Margins:** 44–48px. Title top-left (baseline 56–64px), captions and source line bottom-left (baseline H−36), key number bottom-right, right-aligned at W−48.
- Text never sits on a bright braid without a scrim.

## Motion grammar
- **Enter:** the core comes first: the disc fades in and its rim draws clockwise from 12 o'clock over 0.9s (ease-out). Then streamlines are released in a wave from left to right (each starts at 0.35s + 1.5s × x/W + up to 0.8s jitter) and trace outward over 1.6s (cubic ease-out). Sparks fade in over 1.2s from 2.6s.
- **Hold:** the field breathes (noise drifts at 0.06 units/s) and sparks keep riding; nothing is ever fully still.
- **Change of state = the field changes:** turbulence combs from rough (amplitude 180) to smooth (26) over 2.1s ease-in-out; a swirl term turns the core into a vortex that draws particles in; a circulation term flips over 0.9s to send flow out of the other side. Data points are glowing particles (2.4–3.2px dot, 4× radial glow, fading trail) on scripted paths.
- **Emphasis:** a camera push-in to 1.18× toward the core over 0.8s ease-in-out; a coral counter-current (3px dashes 10/6, crawling at 60px/s) for anything flowing the wrong way; the core rim flashes from 0.8px to 2.8px for the key number; a 3px ivory underline draws under the number over 0.4s.
- **Text:** captions type on at 22–40 characters a second; the hook title docks from centre (60px) to top-left (30px) over 0.8s ease-in-out.
- **Never moves:** the paper, the core's position, captions once set. No bounces, spins, wipes or cuts; scenes cross-fade over 0.3–0.4s.

## Data and diagrams
- **The field is the diagram:** the core is the system, streams pass through it, exits are outcomes (a 9px hairline ring plus a 32px label), a counter-current is feedback.
- **Categories:** at most two, sea green vs coral, as particles. Everything else stays in the stream gradient.
- **Charts** are HUD sparklines: a 150×44px 1px ivory line, a 0.28-alpha baseline with 5px ticks, a glowing end-dot. No bars, axis labels or gridlines.
- **Key number:** bottom-right, counting up ease-in-out, underlined when it lands.
- **Process:** a one-line mono step strip (`collect → sort → route`), the active step at 0.98 with a 3px underline, the others at 0.35.
- **Keep words low:** one title, one secondary line, at most three attached labels of 1–3 words, one number. The field carries the meaning; the rest goes in speaker notes.

## Do / don't
- **Do** colour streams by identity, let overlap make the light, and keep labels attached to what they name.
- **Don't** colour by random hue, use more than two categorical colours, draw solid shapes on the field, add drop shadows or glassy panels, or set long text over braids.
- **Don't** copy the trade dress of a real data-art studio, observatory, weather service or screensaver: no logos, product names or signature palettes. Evoke the genre; keep these hexes or shift them.
- **Cliché to avoid:** the generic "galaxy of particles" or blue-purple neon nebula with no structure. The field must show a real direction, an obstacle and an outcome.

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Flow Field style (`styles/data-infographs/flow-field.md`). Storyboard first: name the core, the streams and the exits for each slide, and the one change in the field that tells its point."
