# Light Imaging: Bioluminescent

## The look
The midnight zone: near-black blue water, marine snow drifting in parallax, and nothing lit except living light. Jellyfish pulse, siphonophore chains light bell by bell, plankton gathers into words, and every glow is additive cyan, teal and electric blue with rare magenta and amber accents. It feels quiet, deep and a little magical.

**Use it for** science and nature, discovery and exploration stories, "hidden systems" and networks, research reveals, wellbeing and calm, and any talk that wants wonder rather than urgency. **Avoid it for** bright, loud brand launches, dense tables, finance and compliance, anything printed, and rooms with washed-out projectors where near-black turns grey.

## Palette
| Role | Hex |
|---|---|
| Water, top → middle → floor | shallow `#0C2C4A` → `#041428` → `#000206`; deep `#030C1A` → `#01060F` → `#000206` (blend by depth) |
| Haze and daylight from above | `#144669` haze at 5–12% (fainter when deeper); `rgba(14,52,84,.2)` fading to 0 over the top 55% |
| Marine snow | `#B2CEE4` |
| Primary light (headlines, animals, flows) | cyan `#50E8FF` |
| Axes, secondary flows | teal `#28E6C3` |
| Context, far animals | blue `#468CFF`; violet `#9678FF` (unlit / dim state) |
| Secondary labels | icy cyan `#8DF2FF` |
| Accent, error signal, rim organs | magenta `#FF50CD` |
| The key number, a lure | amber `#FFAC46` |
| Right / wrong, rarely | green `#6EFFBE` / red `#FF4A3C` |

Cores of every light go toward white (60% mix); colour lives in the halo. One warm accent per scene at most.

## Typography
- **Headlines:** `italic 600 66–84px Constantia, Georgia, "Palatino Linotype", serif`. Takeaways upright at 80px.
- **Key numbers:** `700 132px` in the serif stack.
- **Labels:** `700 30–40px Bahnschrift, "Segoe UI", Arial, sans-serif`.
- **Instrument readout (optional decoration):** `15px Consolas` at 45–72% opacity, top right (`DEPTH 0840 m`). It is texture, never content.
- All type is light: a wide halo (blur 2.6×b), a tight glow (1.1×b), then a near-white core (b = 10–20). Minimum sizes: headline 66px, labels 30px.

## Texture and finishing
- **Additive light (essential):** everything luminous is drawn with `lighter`, built from radial glow sprites: a soft halo with a hot centre, and a white pinpoint core.
- **Marine snow (essential):** three parallax layers: 260 tiny far motes, 110 mid motes, and 16 large out-of-focus bokeh discs. They sink slowly and stream upward when the camera descends; motes near an animal pick up its colour.
- **Water:** the depth gradient, a slowly drifting teal haze, and the last daylight scattering from above (light shafts only in shallow scenes).
- **Depth of field:** far animals are drawn small and pre-blurred (about 1.4px at half size), then scaled up.
- **Vignette** `rgb(0,0,4)` to 60%, and **mono grain** at 3.5%, re-seeded 24 times a second.

## Shape language and layout
- **Line quality:** hairlines (1–1.8px) wrapped in soft glow; nothing hard-edged or filled opaque. Translucent forms are gradient washes (7–24% alpha) with a bright rim.
- **Recurring components:** a jellyfish (pulsing bell, chasing rim light organs with one magenta in five, 14 tentacles with beads of light running down); a siphonophore chain (a stem of glowing bells); plankton swarms that hold a silhouette; plankton currents (dotted streams); a comb jelly with rainbow ripples; an anglerfish lure for reveals.
- **Layout:** float things in open water with generous dark space; use at most 3 lit objects per scene. The headline sits top left or centre; a corner header holds the question once it has been asked. Margins of 36–64px.

## Motion grammar
- **Enter:** words **form out of gathering plankton**: points sampled every 3px swirl in from a cloud (1.1–1.4s, ease-in-out, each point starting up to 42% late), then the crisp glowing text fades up over 0.35s while the plankton dims to 15%. Animals **switch on** with a flicker (0.3–0.5s); nerve-net nodes light in rings 0.28s apart; chain bells light 0.07s apart. Labels land with a 0.3s fade and a 16px settle (ease-out).
- **Always alive:** bells pulse at 0.45Hz, rim lights chase, tentacles sway, plankton twinkles, snow drifts.
- **Transitions:** a **descent** (the camera sinks about 1,100px in 1.0s, ease-in-out; snow streaks upward); a **plankton bloom**, a sparkling wall sweeping across the screen in 0.65s that reveals the next scene behind it; or **darkness then a lure**: lights dim over 0.3s and a lure flickers on and lights new water with a radial reveal (0.7s, ease-in).
- **Emphasis:** the number pops (16% overshoot decaying at e^(−5t)) and flashes toward white; two rings expand (cyan to about 480px over 1.4s, magenta inside it); a burst of 260 plankton sparks flies out. An error ripples back through the network in magenta.
- **Header:** the question shrinks from 66px to 44px and glides to the top-left corner (0.65s), where it stays.
- **Never:** hard cuts, spins, bounces (except the number pop), or fast linear moves. Formed text holds still.

## Data and diagrams
- **Bars and progress:** a siphonophore chain along a curve: bells lit cyan up to the value, unlit violet beyond, on a dotted teal plankton baseline. The chain head glows brighter.
- **Key number:** glowing serif in amber or cyan, a small label above it, rings and a plankton burst when it lands.
- **Networks and systems:** a jellyfish whose nerve net is the diagram: nodes as glowing dots, edges as hairlines whose glow encodes weight, pulses travelling along edges. **Flows:** plankton currents with a dot arrowhead.
- **Groups and counts:** plankton swarms that tighten from a cloud into a silhouette.
- **Keep words low:** a headline of up to 5 words, labels of 1–3 words, one number per scene, and at most two labels on screen besides the header. Explanations go in speaker notes.

## Do / don't
- **Do** keep the water dark, let light be the only colour, use space generously, and make things switch on rather than slide in.
- **Don't** use opaque fills, flat white text, hard shadows, more than one warm accent per scene, or busy screens.
- **Don't** copy real trade dress: no named documentary or aquarium title styling, no film characters or mascots, no logos. Draw generic animals.
- **Clichés to avoid:** a toothy anglerfish jump-scare, bubbles everywhere, sonar HUD text as content, and "under the sea" puns.

## Apply to my topic
"Build **<topic>** as a motion deck in the Light Imaging: Bioluminescent style (`styles/light-imaging/bioluminescent.md`). Storyboard first: name the one living light that carries each beat (jelly, chain, swarm, current, lure) and how each scene is revealed."
