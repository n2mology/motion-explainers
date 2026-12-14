# Data Infographs: Parchment Topology

## The look
A vintage survey sheet on aged cream paper: brown contour lines with heavier numbered index contours, a soft grey hillshade, pale green woodland, a blue lake with water lining, a red dashed route, and a printed collar with neatline, scale bar and north arrow. It prints plate by plate and feels patient and trustworthy: the idea becomes a place you can walk.

**Use it for** anything that can be framed as a landscape: optimisation and trade-offs, risk or cost surfaces, journeys and strategy roadmaps, where something is high or low, geography itself; thoughtful general, academic and planning audiences. **Avoid it for** dense tables, more than one or two numbers per slide, urgent or high-energy tones, and topics where a map metaphor would mislead.

## Palette
| Role | Hex |
|---|---|
| Paper | `#EEE5CB` (label halo `rgba(238,229,203,0.9)`) |
| Ink: collar, neatline, names, cartouches | `#1E1A16` |
| Contours: normal 0.65px / index 1.45px | `rgba(162,100,58,0.72)` / `rgba(150,88,48,0.95)`; numerals `#8C502A` |
| Hillshade plate (multiply, 85%) | warm grey, up to `rgb(185,174,165)` on shadowed slopes |
| Woodland plate | `#C8DBA8` at 69% |
| Lake fill / shoreline / water lining | `#A8CCD6` at 92% / `#346C92` 1.3px / `#3F7FA6` 0.6px, five lines fading 75%→35% |
| Water names | `#2C6D96` italic |
| Route, walker, emphasis rings, key number | red `#B5352A` (darker label red `#8E2A22`) |
| Section grid, optional | `rgba(190,70,50,0.28)`, 0.8px dashed 10/4 |

Brown is relief, blue is water, green is cover, red is the route or the point. Nothing else gets colour.

## Typography
- **Names and cartouches:** `Georgia, "Book Antiqua", serif`. Land names `700 26–30px` caps tracked +2.5px; water names `italic 400 28–32px` tracked +1.5px in water blue; every name on the map gets a 4px paper halo.
- **Cartouche title:** `700 24–28px` caps tracked +1–2px. **Key number:** `700 64–80px`, ink while counting, red when it lands.
- **Collar and contour numerals:** `"Segoe UI", Arial, sans-serif`, `400–600 11px`. These are texture: never put meaning only there.
- **Hook title:** `700 64px` in a centred cartouche, docking to `700 28px` in the collar's title block (bottom right).
- Minimum 24px for anything the audience must read.

## Texture and finishing
- **Plates (essential):** each colour is its own layer: hillshade multiplied at 85% (light from the upper left), woodland at 69% where a noise mask is high, lake at 92% below the water level. Mis-registration is a motion beat, not a resting state.
- **Contours (essential):** marching squares on a 3px grid, every 40 units; every 5th is an index contour, numbered along the line and reading uphill, with the contour broken around its numeral.
- **Water lining:** five thin lines inside the shore at depths 3, 9, 17, 28 and 42 below the water level.
- **Age (essential, subtle):** a vertical fold crease at the centre (a 20px highlight-then-shadow band at 18% / 10%), seven multiply foxing spots (`rgba(180,150,100,0.10)`, 30–140px), a warm vignette (`rgba(80,60,30,0.18)`), and monochrome grain at 3.5% reseeded 12 times a second.

## Shape language and layout
- The map fills a neatline from (36,30) to (1244,620): a 1.2px inner line plus a 0.6px outer line 4px outside it, with 8px graticule ticks at the quarters.
- The collar below holds small credits at the left, the north arrow (a five-point star on a 46px staff), a black-and-white scale bar (a quartered first unit, then 60px units), and the sheet title at the right.
- **Cartouches:** paper boxes at 97% with a 1.6px ink rule and a 0.7px inner rule inset 6px; they sit in map corners, never over the feature being discussed.
- **Routes:** red dashes 6/4 at 1.7px with a walker dot (3.8px red in a 5.5px paper ring). **Emphasis:** a hand-drawn red ring, slightly wobbly and overshooting.

## Motion grammar
- **Print order (enter):** frame and collar 0–0.6s; collar text 0.25–0.9s; hillshade fades in 0.3–1.0s; woodland slides 7px into register 0.6–1.3s; lake 0.9–1.5s with its lining rippling outward (each line 0.12s later); contours rise from the shore to the summit like a tide, 1.2–3.4s ease-in-out; names land 0.5s each; streams trace downhill 2.6–3.8s; the route walks itself down 3.5–5.0s (ease-in-out) with the walker leading.
- **Camera:** a slow push of +2% over the shot; for detail, zoom 2.3× onto a feature (0.8s ease-in-out) and back out (1.0s). Line widths shrink by √zoom so ink stays fine.
- **Emphasis:** a red ✗ drawn in 0.2s; a red ring penned round the goal over 0.7s; the key number turns red and a 3.5px red underline draws (0.3s).
- **Transitions:** cartouches fade in over 0.3s; the takeaway cartouche rises 12px over 0.5s (ease-out).
- **Never moves:** the terrain, contours, collar and paper. No spins, bounces or 3D tilts.

## Data and diagrams
- **The surface is the data:** pass any `height(x,y)`: a cost, risk or density surface, or a smooth blend of hills placed at your values. High and low must mean something you say out loud.
- **Points:** ink ✗ survey marks (4px arms, 1.6px); spot heights as a small ✗ plus a number.
- **Process:** the route is the process; each step is a stop on it, labelled in italic 13–14px world type that reads at 30px when zoomed.
- **Charts:** only inside a cartouche: 1px axes at 40% ink, a 3px red line, an italic serif axis caption, no gridlines.
- **Keep words low:** one cartouche per slide (a title of 2–4 words, one number), at most three place names, and the collar's small type. Every other explanation goes into speaker notes.

## Do / don't
- **Do** name places for what they mean, keep red for the one route or point, and let the print order tell the story.
- **Don't** use rainbow elevation tints, 3D terrain, drop shadows, glossy pins, or modern web-map chrome.
- **Don't** copy a real national mapping agency's trade dress: its name, series title, seal, sheet numbering, exact collar wording or real coordinates. Invent the sheet name and credits and print "Illustrative map. Not for navigation." Evoke the genre; keep these hexes or shift them.
- **Cliché to avoid:** a treasure-map X with burnt edges and a compass rose. This is a survey sheet, not a pirate chart.

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Parchment Topology style (`styles/data-infographs/parchment-topology.md`). Storyboard first: say what height means on this map, where the high and low places are, and what the route walks from and to."
