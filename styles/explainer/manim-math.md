# Explainer: Manim Math

## The look
The classic programmatic math-animation look: pure black, crisp anti-aliased vector lines, a restrained set of soft blue, teal, yellow, red and green, and LaTeX-like serif math with italic variables. Axes with tick marks, curves, arrows, braces and surrounding rectangles do all the explaining. Everything moves on one smooth sigmoid ease. It feels patient, precise and quietly beautiful: the idea is the star.

**Use it for** maths, statistics, physics, algorithms, finance formulas, any argument with an equation or a graph at its heart, and technical audiences who like to see the derivation. **Avoid it for** brand or sales decks, emotional storytelling, people-centred topics, and slides that are mostly words or photographs.

## Palette
| Role | Hex |
|---|---|
| Background | `#000000`, nothing else |
| Text, axes, arrows | `#FFFFFF`; secondary captions `#BBBBBB`; dimmed and inactive `#888888`; faint guides `#444444` |
| Main curve, first variable | blue `#58C4DD` (deep blue `#236B8E` for fills at low opacity) |
| Parameters, second series | teal `#5CD0B3` |
| The thing to look at (highlight, Indicate, surrounding box, moving dot) | yellow `#FFFF00` |
| Ghosts, step arrows, secondary highlight | gold `#F7D96F` |
| Wrong, negative values | red `#FC6255` |
| Right, tangents, "goes up" | green `#83C167` |

Colour carries meaning: a symbol keeps its colour in every equation, label and curve it appears in. These are the classic default colours of the genre (the library's own constants); keep them.

## Typography
- **One serif for everything:** `"Century Schoolbook", Cambria, "Times New Roman", serif` (Century Schoolbook is closest to the Computer Modern feel). Variables are *italic*; numbers, operators and words are upright. Weight 400; 600 only for the hero number.
- **Sizes at 1280×720:** title 52px with a full-width 2px underline; equations 46–52px; axis numbers 26–28px; axis and curve labels 34–38px; sub- and superscripts at 0.62×, shifted 0.22 em down or 0.42 em up; the hero number 104–136px.
- **Minimums:** headline 44, every label the viewer must read 26, key numbers 96.
- Never use sans-serif, bold body text, or all caps.

## Texture and finishing
- **None, on purpose.** The finish is crisp anti-aliased vectors on true black: no grain, no glow, no vignette, no gradients, no shadows. That restraint is what makes it read as the real medium.
- Strokes: axes 2.5px, ticks 2px (±7px), curves 4px, arrows 2.5–3.5px with filled triangular tips (length 13–20px, half as wide), highlight boxes 3–3.5px. All with round caps and joins.
- A ghost of a past position is a 2px gold ring with a 22% fill.

## Shape language and layout
- **Recurring components:** axes with arrowheads and ticks; graphs as smooth polylines; moving dots (9–10px radius) with dashed drop lines to the axis; tangent lines; curved arrows (quadratic arcs) between positions; **braces** under a term with a short caption; **surrounding rectangles** (buff 8–24px) round the key term; ticks ✓ and crosses ✗ drawn as strokes.
- **Layout:** one continuous scene. The title sits top centre, then shrinks into a header at top left. Graphs live on the left two-thirds with the origin about 110px in and 110px up; equations sit on the right third. Generous black space; never fill the frame.

## Motion grammar
- **One ease:** the sigmoid "smooth" rate function (inflection 10) for everything; "there and back" for pulses.
- **Write (text enters):** each glyph's outline traces on, then its fill rises as the outline fades. Glyphs lag by min(4/n, 0.2) of the run. 0.6–1.1 s per line.
- **Create (lines enter):** axes grow from the origin, then ticks grow in sequence; curves draw from left to right in 0.5–1.1 s.
- **Transform:** matching glyphs fly to their new places, resizing and recolouring; the rest fade while shifting with the group (0.4–0.65 s). Use it for title → header, "?" → answer, and one axis label into the next.
- **Emphasis:** a surrounding rectangle draws in (0.35–0.45 s, starting at the upper right and running anticlockwise), then **Indicate**: the term scales up 20% and turns yellow, there and back over 0.45–0.55 s. A **passing flash** (a bright yellow piece 25–40% of the path long) runs along a curve or arrow to show flow.
- **Camera:** one moving camera pans and zooms (0.6–0.7 s, smooth) to the next region of the same world. Never cut.
- **Never moves:** the background; finished equations stay put unless they Transform. No bounces, no spins, no overshoot.

## Data and diagrams
- **Line charts** are mathematical graphs: axes with ticks and plain numbers, the curve in blue, a moving yellow dot on it, its value as a live number (`f(x) = 0.61`). Relabel an axis by Transforming its label rather than drawing a new chart.
- **Process:** words in a row joined by white arrows; the active stage turns yellow and grows 8%; a grey curved arrow loops back for a cycle.
- **Key number:** large, upright, white; it Transforms out of the chart into the hero position, gets a surrounding rectangle and Indicates to yellow.
- **Keep words low:** say it with one equation or one graph per beat, a 1–3 word label on each curve, and a two-part takeaway joined by an arrow. Derivations and caveats go in speaker notes.

## Do / don't
- **Do** colour-code symbols consistently, let one thing move at a time, use the same smooth ease everywhere, and build each new idea out of the previous one with Transform.
- **Don't** add glow, gradients, 3D bevels, drop shadows, emoji, photographs, sans-serif type or bouncy easing.
- **Don't** copy any channel's trade dress: its mascots or characters, logo, intro sting or end card. The colours above are the genre's look; keep them.
- **Clichés to avoid:** a blackboard texture, chalk fonts, floating random equations as wallpaper, and "Let's do some maths!" titles.

## Apply to my topic
"Build **<topic>** as a motion deck in the Explainer: Manim Math style (`styles/explainer/manim-math.md`). Storyboard first: find the one equation or graph that carries the idea, and plan each beat as a Write, Create, Transform or Indicate on it."
