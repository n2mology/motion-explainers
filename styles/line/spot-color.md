# Line: Spot Color

## The look
Friendly explainer drawings made from one even-weight outline: simple, instantly readable symbols (a bulb for an idea, a sun for energy, a board for a lesson, a small audience for people) with rounded shapes and flat colour fills. It feels approachable, clear and optimistic; each picture says one thing.

**Use it for** explainers, onboarding, teaching, process walk-throughs, public talks and mixed audiences, especially when the ideas are abstract and need a concrete symbol. **Avoid it for** dense quantitative results (use a chart style), sombre subjects (loss, disasters), luxury or high-fashion tone, and anything that needs photographic or scientific accuracy in the drawing.

## Palette (free, built per topic)
Colour is chosen to suit the topic, not fixed. Build it from **one topic hue** with this recipe:
| Role | Rule | Example (hue 205, water) |
|---|---|---|
| Paper | very light, slightly tinted: `hsl(H 30% 97%)` | `#F5F8FA` |
| **Line** (all outlines, all text) | one dark ink, near-black tinted toward H: `hsl(H 25% 16%)` | `#1F2A33` |
| Main fill | `hsl(H 70% 62%)` | `#5AA9E2` |
| Light fill / tint | `hsl(H 70% 88%)` | `#CBE4F6` |
| Accent (emphasis only) | near-complementary: `hsl(H+190 85% 58%)`, used on ≤10% of the area | `#EFA339` |
| Neutral fill | `hsl(H 10% 90%)` for secondary objects | `#E3E6E8` |
Pick H from the subject (e.g. water 205, growth 140, warmth/energy 35, health 350, calm/space 255, earth 25). For a talk with several sections you may give each section its own H, but keep the ink, paper and accent fixed. One slide uses at most main + tint + accent + neutral. Check that the ink on paper and the ink on the main fill both stay readable.

## Typography
- Headlines and key numbers: `700 "Arial Rounded MT", "Segoe UI Semibold", Arial, sans-serif` (the installed family name is "Arial Rounded MT"; "…Bold" silently falls back), 44–56px (numbers 72–120px), in the line colour.
- Labels and captions: `600 24–28px "Segoe UI Semibold", "Segoe UI", sans-serif`. Labels are 1–3 words placed next to the icon, never inside it.
- Never set text below 22px at 1280×720. Use no handwriting faces; the drawing provides the warmth.

## Texture and finishing
None. The surfaces are flat, with no grain, gradients or shadows. The finish comes from three details:
- **Even line:** one stroke width for everything, **3px at 1280×720**, and round caps and round joins. A scaled icon gets `stroke-width = 3 / scale` so it keeps the same visible weight. Don't use `vector-effect: non-scaling-stroke`: it breaks the `pathLength` draw-on in Chrome.
- **Highlight cut:** one short paper-coloured stroke (about a third of the shape's curve, same width as the line) on the upper left of round filled shapes (a bulb, a ball, a planet).
- **Offset fill (optional, pick it for a whole deck or not at all):** the fill shape is shifted 4–6px down and to the right of its outline, so a sliver of paper shows on the upper left.

## Shape language and layout
- **Symbols:** design on a 24-unit grid and draw at 96–200px. Build them from circles, rounded rectangles (corner radius 4/24), straight lines and single arcs. Use 3–7 strokes per icon and **one idea per icon**. The symbol must read at a glance from a distance: a bulb = idea, rocket = launch/growth, sun = energy, board = teaching, check = done, magnifier = look closer, gear = process, chat bubble = talk.
- **People:** natural proportions (the head is about 1/6.5 of the height), a head circle with no facial features or two dot eyes at most, a torso as a rounded pill, and arms and legs as single round-capped strokes. An audience is a row of heads and shoulder arcs seen from behind. One body shape varies only by fill colour and small cues (hair, a bag); avoid stereotyped details.
- **Objects:** strip each one to its silhouette plus 1–2 defining lines (a bulb is a round glass, a screw base of 2 lines and a filament).
- **Gaps:** where one line passes behind another, leave a 6–8px gap in the line behind. It keeps drawings airy.
- **Layout:** generous white space; one hero symbol (about 40% of the height) or a row of 3–4 small symbols joined by arrows. Keep a 64px outer margin. The headline sits at the top left or centred above.

## Motion grammar
- **Enter:** outlines **draw on** (stroke-dashoffset, 0.6–0.9 s, `power1.inOut`) from the shape's natural start point. The fill fades in 0.15 s behind the line (0.25 s). Small icons can instead **pop**: scale 0.6 → 1 with `back.out(2)` over 0.35 s, origin at the bottom centre. Stagger a row of icons by 0.12 s.
- **Connect:** arrows between symbols draw on (0.4 s), and their head appears once the line arrives.
- **Emphasis:** the accent-colour fill floods into one shape (0.3 s). Rays appear around a bulb or sun, drawing outward from 70% to 100% of their length. A single 6% scale pulse.
- **Gentle loops while holding:** a ±3px bob (2.4 s, `sine.inOut`, yoyo), sun rays turning (one turn per 20 s), a soft glow pulse. Keep at most two loops on a slide.
- **Transition:** carry an icon into the next slide and move or scale it (it becomes the next slide's heading symbol). Otherwise the old drawing un-draws (reversed draw-on, 0.4 s) before the next one draws.
- **Never:** spinning or shaking icons, bouncy text, morphing faces, or fast cuts.

## Data and diagrams
- **Bars:** rounded-top rectangles with the 3px line and a tint fill. The bar that matters takes the main or accent fill. They grow from the baseline (0.6 s, staggered 0.1 s). Values sit above the bars in the label face, and a small icon at each bar's foot replaces the category word where possible.
- **Pictograms:** repeat one simple icon (person, house, drop) to show counts, with filled vs outline-only for the share (e.g. 3 of 10 filled = 30%).
- **Lines:** the same 3px stroke, circle markers at key points only, and the curve drawing on left to right.
- **Process:** 3–5 symbols in a row joined by drawn arrows; the current step gets the accent fill.
- **Key number:** big rounded numerals beside one symbol that explains them.
- **Keep words low:** a claim headline of 8 words or fewer, labels of 1–3 words, and no paragraphs on the slide. The symbol does the explaining; the explanation goes in the speaker notes.

## Do / don't
- **Do** keep one line weight and one ink colour for everything, draw each idea as one clear symbol, choose colour from the topic, and leave white space.
- **Don't** use the "corporate flat people" clichés: tiny heads, giant distorted limbs, purple skin, or floating plants and laptops as filler.
- **Don't** clutter with clip-art: decorative icons that carry no idea, more than about 5 symbols on a slide, mixed icon sets, or mixed line weights.
- **Don't** add outline-less flat shapes, gradients, drop shadows, or a fixed brand palette. Never copy the reference image's colours or artwork, or any real company's icon set or illustration system.

## Apply to my topic
"Build **<topic>** as a motion deck in the Line: Spot Color style (`styles/line/spot-color.md`). Storyboard first: pick the topic hue, and name one symbol per slide."
