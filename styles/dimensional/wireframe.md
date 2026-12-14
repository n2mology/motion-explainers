# Dimensional: Wireframe

## The look
A vector-display world: a perspective wire-mesh landscape with true hidden-line removal, glowing phosphor-cyan lines on deep navy, a wireframe globe in the sky, and a heads-up display of bracketed panels, typed-on labels and big monospace readouts. Precise, technical and nocturnal, like an early vector-graphics flight console.

**Use it for** terrain and elevation, routes and navigation, cost or risk surfaces, technical and scientific talks, engineering and security. **Avoid it for** warm or human stories, children, lifestyle content, bright rooms that wash out a dark frame, and data needing many colours.

## Palette
| Role | Value |
|---|---|
| Sky (top → 75% → horizon) | `#02051a` → `#081440` → `#0f2160`; 160 faint stars `rgba(190,240,255,≤.7)` above the horizon |
| Mesh fill (the "night" that hides lines) | navy `rgb(5,10,34)` fogging to haze `rgb(14,30,88)` with distance |
| Mesh lines | `rgb(40,200,255)` in the valleys to `rgb(210,250,255)` on ridges; the scan band pushes them toward white |
| HUD accent, text | cyan `#7feaff`; readout white `#e8fbff`; panels `rgba(3,8,30,.86–.88)` |
| Marker and its trail | amber `#ffd36b` |
| Wrong / right | red `#ff5a6e` / green `#5dffb0` (green also for the final key number) |
| Globe | lines `#6eebff`, disc `#040a26`, rim `rgba(150,245,255,.95)`, halo `rgba(80,220,255,.18)` |
| Finishing | scanlines `rgba(0,0,0,.12)`, vignette toward `rgb(0,0,10)` at 0.45 |

## Typography
- One monospace family: `Consolas, "Lucida Console", "Courier New", monospace`.
- **Headline:** `700 44–60px` `#e8fbff` on a dark plate `rgba(2,5,26,.85)`, typed on with a blinking block cursor and underlined by a 3 px cyan bar (120 px, shrinking to 70 px when it docks top left).
- **Readouts:** small label `400 22px` cyan at 80% above a big number `700 60–80px` white (green with a glow when final).
- **Tags:** `600 28px` (renders as Consolas Bold) inside bracketed boxes, uppercase. **Takeaway:** `700 40px` in a HUD box, bottom centre.
- Minimums at 1280×720: headline 44 px, labels 28 px (22 px only for the small readout captions), key numbers 64 px.

## Texture and finishing
- **Hidden-line removal (essential):** draw the mesh rows from far to near, and within a row from the outside in; fill each quad with the fogged navy *before* stroking it. Nearer hills then hide farther lines, so it reads as solid terrain, not a see-through net.
- **Line weight and fade (essential):** width `clamp(1.6 − depth/90, 0.45, 1.6)` px; alpha `(1 − fog × 0.85) × (0.55 + 0.45 × height)`, with fog `smooth(45, 200, distance)`.
- **Phosphor bloom (essential):** a 6 px blur of the finished frame added back with `lighter` at 55%.
- **Scan band:** a Gaussian band 2.2 units wide that adds up to 80% white as it sweeps away from the camera at 26 units/s, wrapping every 150 units.
- **Scanlines** every 3 px at 12% black, a vignette of 0.45, and four 26 px corner brackets inset 28 px (1.5 px cyan at 80%).

## Shape language and layout
- **Line art only.** Objects are wire meshes or 2 px mitred polygons; the globe is 1.2 px latitude and longitude lines every 15°, its back half hidden by an opaque disc.
- **Mesh:** a 2.5-unit grid, 300 units wide and 200 deep.
- **Camera:** perspective, focal 760 px, low pitch (0.02–0.22 rad) for flights, steep (about 0.55 rad) for a final overview.
- **HUD panels:** a dark box with a 1.2 px border at 45% accent, a solid 4 px accent bar on the left edge and 12 px corner ticks on the right. **Tags:** a dark box with a 1.5 px accent border. **Marker:** an amber ring (radius 16 px) with four crosshair ticks and a 5 px dot. **Vectors:** dashed polylines (10/6) at 2.5–3 px with a glow and an open arrowhead, draped on the surface.
- **Layout:** the horizon around 40% down, the globe upper right, a readout panel on the left or right third; the headline docks top left at x = 56. Keep panels off the marker's path.

## Motion grammar
- **Enter:** corner brackets snap on at 0.08 s. The headline types over about 1 s with the cursor blinking at 2 Hz, then shrinks into the header over 0.8 s (ease-in-out). The mesh **scans in** from the camera to the horizon (reveal distance 18 → 198 units over 1.9 s, ease-in-out) behind a bright scan front; the globe traces itself.
- **Transition:** the camera flies over the terrain in moves of about 1–1.1 s (ease-in-out) with holds of 1.7–3.3 s; no cuts.
- **Emphasis:** panels wipe open left to right over 0.35–0.4 s. Tags wipe in and type on (the text is complete by 70% of their entrance). The marker pulses ±20% at 6 rad/s and steps along its path in 0.3 s hops. A wrong state flashes a red frame at 4 Hz; ticks and crosses draw in 0.15–0.2 s. The key number pops 15% over 0.3 s and turns green with a glow.
- **Exit:** panels fold away (0.4 s) with their tags.
- **Never moves:** the scanlines, the corner brackets, the horizon tilt (no camera roll). No bouncy eases.

## Data and diagrams
- **Charts live in HUD panels:** 1 px cyan gridlines at 20%, a 2.5 px green line with a 10 px glow, 6 px square markers, the latest value as a big readout.
- **The landscape is the diagram:** map a quantity to height (cost, risk, distance) and tell the story as the marker's path across it, with the route glowing amber.
- **Process:** places on the terrain joined by dashed vectors; feedback is a red vector. Verdicts are a glowing tick or cross in the readout.
- **Keep words low:** one panel or one place per idea. Tags are 1–3 words in capitals, at most three on screen; one readout number per panel; one typed takeaway of six words or fewer. The rest goes into speaker notes.

## Do / don't
- **Do** fill before stroking, keep lines thin and glowing on near-black navy, and keep the HUD sparse.
- **Don't** shade surfaces, use more than one accent besides cyan per scene, set paragraphs in panels, or let lines show through hills.
- **Don't** recreate a specific film's, game's or console's interface, logo, title lettering or vehicle designs. Evoke the vector-display genre with your own panels.
- **Don't** use the clichés: a neon sunset with palm trees over the grid, a chrome title, a rotating wireframe skull or a scrolling wall of hex code.

## Apply to my topic
"Build **<topic>** as a motion deck in the Dimensional: Wireframe style (`styles/dimensional/wireframe.md`). Storyboard first: decide what the terrain's height means, then one place on it per idea, naming the camera move, the marker and the single readout for each beat."
