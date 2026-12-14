# Explainer: Tech Glow

## The look
Polished tech motion graphics: deep navy-to-indigo space with slowly drifting electric glows, a perspective floor grid rolling toward the viewer, dark translucent cards with thin neon gradient borders, gradient-stroked icon tiles wired into node diagrams, light pulses racing along the connectors, gradient headline type, and bloom on everything bright. It feels sleek, confident and futuristic, like a product keynote.

**Use it for** software, platforms, data flows, system architecture, product launches, startup pitches, and technical audiences or investors who expect polish. **Avoid it for** nature, history, craft, health and human stories, anything that should feel warm or handmade, and print or bright-room projection where glow washes out.

## Palette
| Role | Hex |
|---|---|
| Background gradient (top-left → bottom-right) | `#03041A` → `#080A2D` → `#120B3C` |
| Drifting glows (additive) | blue `#3D7BFF` 24%, violet `#8F5BFF` 30%, cyan `#3FE3FF` 17%, magenta `#E04DFF` 17%, indigo `#4B3BFF` 12% |
| Primary accent: borders, connectors, tiles | cyan `#3FE3FF` → violet `#8F5BFF` gradients; pulse tails `#9FF0FF` with a white head |
| Text | `#EEF2FF`; secondary `#B3BBEC`; muted labels `#9AA3D8` |
| Headline gradient | `#FFFFFF` → `#C8F4FF` → `#7FDCFF` → `#9A78FF` |
| Number gradient | `#7FF0FF` → `#5D9BFF` → `#A77BFF` |
| Card / tile bodies | `rgba(22,26,72,.8)` → `rgba(8,9,32,.86)`; tiles `#171B4D` → `#090A28` |
| Wrong / right | `#FF4F7A` / `#3CF0B4` |

## Typography
- **Headlines and numbers:** `700 Bahnschrift, "Segoe UI", sans-serif` (Bahnschrift's squared geometry carries the tech feel). Headline 70–80px, hero numbers 80–132px, both gradient-filled.
- **UI text:** `"Segoe UI", Arial, sans-serif`. Sub-line `400 22px`; pill labels `600 18–24px`; card labels and axis text `500–600 22–30px`.
- **Eyebrow:** `600 14–18px` caps, tracked +3px, in cyan, led by a small glowing dot.
- **Minimums at 1280×720:** headline 44, every label the viewer must read 22 (28 for video), key numbers 64.

## Texture and finishing
- **Bloom (essential):** downsample the frame to 320×180 with brightness 0.9, contrast 2.6, saturate 1.4; blur it at 2.5px and (at 160×90) 4px; add both back with `lighter` at 45% and 50%.
- **Glows (essential):** five big radial glows, additive, drifting on slow sines (periods of 20–35 s) and breathing ±7% in size.
- **Perspective grid (essential):** horizon at 60% height, 1px lines fading in toward the bottom (up to 22% opacity), cross-lines rolling toward the camera at 0.35 per second.
- **Particles:** about 90 small specks drifting upward, twinkling; the larger ones get a soft halo.
- **Vignette:** a radial darkening to `rgba(2,3,16,.45)` at the corners, last.
- No grain, no scanlines, no film effects: it is clean digital light.

## Shape language and layout
- **Cards:** radius 20–26px, a dark vertical gradient body, two inner corner glows (cyan top-left, violet bottom-right), a 1.5px gradient border, a short white highlight along the top edge and a soft drop shadow (blur 44, offset 18).
- **Icon tiles:** rounded squares (radius 26% of size), gradient stroke, a halo behind and a line icon (stroke 4.2% of size, round caps) inside. Sizes: 70–92px, hub 156px.
- **Connectors:** cubic curves, a 9px faint glow under a 1.8px gradient line, small hollow end dots; **pulses** are comet-tails with a hot white head.
- **Pills:** fully rounded, dark fill, thin gradient border, optional leading dot.
- **Layout:** headline block on the left third (x≈80), the diagram on the right two-thirds, one hub in the middle with inputs left and outputs right. 80px margins.

## Motion grammar
- **Enter:** glows bloom up (1 s, ease-out); tiles pop with a back ease over 0.5 s, staggered 0.13 s, while their icons draw on (0.6 s) and flash bright; connectors trace out in 0.55 s (cubic in-out) with a glowing head, then start carrying pulses (a full run every 1.6–1.8 s). Headlines rise word by word (each word rises 0.45× its size and fades in, ease-out); cards slide up 24px.
- **Camera:** a slow push (scale 1.06 → 1 over 4–5 s) with a gentle 2–3px drift; scene changes are camera moves: a pan (0.6 s) or a push *through* a hub with light-speed streaks and a white-cyan flash.
- **Emphasis:** the target card flashes its border; the hero number scales up 10% and two rings expand from it (decaying over about 0.4 s); a hub "breathes" its glow.
- **Counting:** numbers count with an ease-out, so the ticks slow as they settle.
- **Never moves:** the background gradient and the horizon line. No bounces beyond the tile pop, no rotation of text, no hard cuts.

## Data and diagrams
- **Node diagrams** are the native chart: inputs → hub → outputs, each a tile with a 1–2 word label under it, pulses showing direction.
- **Line and area charts** live on a card: faint 1px gridlines, the line in a blue→cyan gradient, an area fill fading from cyan 28% to nothing, a glowing dot at the tip.
- **Stat card:** an eyebrow label, a gradient number and a small sparkline.
- **Keep words low:** a headline of at most 6 words plus one sub-line, 1–2 word tile labels, one stat per card. Put the explanation in speaker notes.

## Do / don't
- **Do** keep the background dark, run bloom and vignette on every frame, let pulses show direction, and keep one hub per diagram.
- **Don't** use white backgrounds, stock photos, 3D chrome text, rainbow gradients, or more than two accent hues per element.
- **Don't** copy any real company's trade dress: its logo, product names, UI chrome or keynote title cards. Use generic line icons; keep these hexes or shift them.
- **Clichés to avoid:** a glowing brain, binary-code rain, a globe wrapped in network lines, a handshake made of particles, and a "the future is here" headline.

## Apply to my topic
"Build **<topic>** as a motion deck in the Explainer: Tech Glow style (`styles/explainer/tech-glow.md`). Storyboard first: draw the topic as one hub-and-spoke node diagram and plan which pulse runs in each beat."
