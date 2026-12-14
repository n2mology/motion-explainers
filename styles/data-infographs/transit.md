# Data Infographs: Transit

## The look
A schematic metro map on warm off-white paper: fat coloured lines locked to 0°, 45° and 90° with rounded bends, station ticks, white interchange rings, a pale river and clean sans lettering, with an amber dot-matrix departure board for the numbers. Orderly, civic and quietly confident: complexity made walkable.

**Use it for** processes, pipelines, roadmaps, customer journeys, system overviews, supply chains: anything with stages, branches and hand-offs, for any audience. **Avoid it for** precise quantitative charts (distance on a schematic means nothing), emotional or sombre stories, single-idea slides with nothing to connect, and topics with more than about six parallel routes.

## Palette
| Role | Hex |
|---|---|
| Paper | `#F7F5EF` |
| Ink (labels, interchange outlines, title block, legend frame) | `#1B1F3B` |
| Muted (footnotes, station-key glyphs) | `#6A6D80`; on the ink title block, subtitles are `#C9CCE0` |
| River fill / river name | `#BFDDEB` / `#4B8DB0` |
| Route colours, in order of use | blue `#0A6CB8`, red `#DC2A26`, green `#00894A`, orange `#F39419`, purple `#8B4A9C` |
| Departure board | housing `#121317`, bezel `#2E313C`, lit LEDs `#FFB21E`, unlit LEDs `rgba(255,170,40,.085)` |
| Interchange fill, trains | `#FFFFFF` with an ink outline |

The route hues are the classic saturated metro set (strong blue, signal red, deep green, orange, plum) on warm paper; keep them. Red doubles as "wrong" (a red X) and green as "right" (a tick).

## Typography
- **Everything is one clean sans:** `"Segoe UI", Arial, sans-serif`. Station labels `600 20–24px`; interchanges and termini `700 22–26px`; the title block `800 30–44px` (a hook title may open at 68px and shrink as it docks), subtitle `400 13–22px` tracked caps in `#C9CCE0`.
- **Key:** `700/600 16px`. **Footnote:** `400 13px` muted, bottom right. **River name:** `italic 400 16px Georgia, serif` in river ink, the only serif.
- **Board numerals** come from a 5×7 LED font: at 4px pitch, 3×3 LEDs per dot gives 84px numerals.
- **Minimums at 1280×720:** headline 44, every label the viewer must read 20 (28 if the deck will be watched as video on a phone), key numbers 64.

## Texture and finishing
- **Paper (essential):** a cached, low-frequency warm-grey mottle of about ±4% with lighter specks, plus ~420 short curved fibres (75% a shade darker at 7–16% opacity, the rest light).
- **Ink spread (essential):** every route is stroked twice: once 1.6px wider at 16% opacity, then solid.
- **Paper knockout halo (essential):** every label gets a paper-coloured stroke 0.24× its size before the fill, so text can cross lines.
- **Grain:** monochrome noise at 1.8% over the whole frame, re-seeded 12 times a second.
- **Board glow:** lit LEDs bloom softly; unlit LEDs stay faintly visible; a 6px bezel and a faint top glass sheen. No glow anywhere else.

## Shape language and layout
- **Lines:** 12px wide (16px for video close-ups), butt caps, only 0/45/90° segments, corners rounded at 26px radius. Parallel lines keep a fixed gap.
- **Stations:** a 6px tick on the label side, 13px long. **Termini:** a 7px bar, 30px across the line. **Interchanges:** white disc, 3.6px ink ring, radius 10.5 (13 for a hub).
- **Labels** sit on the station's side (n, s, e, w or a diagonal), never on a line; bold for interchanges and termini.
- **Title block:** a solid ink rectangle (about 250×108 at the top right) with your own mark: three or four short route stubs meeting at a ring. **Key:** white box, 1.5px ink frame, "Key to lines", 44×10 swatches, interchange and station symbols.
- **River:** one 34–40px pale band with gentle 60px bends, drawn under everything.
- **Grid:** 40px margins, stations on a 20px grid, the network in the middle 70%, key bottom left, title top right.

## Motion grammar
- **Enter:** the river washes in and the title block settles (0.6 s, ease-out, a 14px drop); the key fades in and its swatches grow, staggered 0.07 s.
- **Draw-on:** each route draws out from its first terminus in turn, 0.9–1.6 s each with a cubic in-out, starts staggered about 0.45 s. Stations tick on as the head passes (a pop over 40px of travel), interchanges pop with a back ease, labels follow.
- **Flow:** once a route is complete, white chevrons (2.6px, every 60px) creep along it at 30px/s; small white trains (18×7) glide at 70–95px/s, easing at the termini.
- **Transition:** the map is one world; a scene change is the **camera travelling along the network** (0.7 s, ease-in-out, scale 1.0 to 1.5). The finale pulls out to the whole map, and labels counter-scale so they never drop below the minimum.
- **Emphasis:** an interchange pulses with two expanding rings (0.6 s period). The board counts with ease-in-out over about 3 s, outlines the settled number, then **flips** to the takeaway: scrambled characters resolve left to right over 0.6 s.
- **Never moves:** the paper, the river, the key and the title once docked. No rotation of the map, no bounces except the interchange pop, no fades between scenes.

## Data and diagrams
- **Process = route:** each stage is a station, each hand-off an interchange, each loop a closed line, each outcome a terminus. A branch is a second colour leaving an interchange at 45°.
- **Numbers live on the board:** one amber dot-matrix board per beat, a short caps label (`ON TIME`) over one big figure. A sequence of values becomes stations along a green line (`12% · 30% · 54%`), with the final one as a terminus ring.
- **Honesty:** add "Diagram not to scale" to every map, and "illustrative" when it is.
- **Keep words low:** station names are 1–2 words, and a map shows at most ~12 named stations. The board holds one label and one number. The explanation goes in speaker notes.

## Do / don't
- **Do** lock every segment to 0/45/90°, keep line widths and gaps constant, give every station a label side, and let one route lead per beat.
- **Don't** draw curves that aren't corner radii, use more than 5–6 route colours, put labels on top of lines without the halo, or add drop shadows or gradients to the map.
- **Don't** copy a real transit system's trade dress: its roundel or logo, its line or station names, or its map title. Invent your own mark and route names; the colours above are the genre's, keep them.
- **Clichés to avoid:** "Mind the gap" jokes, a literal train photo, an overcrowded map and route names that are puns on the topic.

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Transit style (`styles/data-infographs/transit.md`). Storyboard first: draw the whole topic as one network map, then plan the camera's journey station by station."
