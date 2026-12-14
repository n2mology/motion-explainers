# Data Infographs: Editorial

## The look
A newspaper-style data graphic. Warm salmon paper, a serif headline that *states the finding*, a hairline grid, and one claret highlight series against quiet greys. Every series is labelled directly, a few handwritten notes ink in, and a small-caps source line sits at the bottom. It feels calm, credible and adult: the chart is the argument.

**Use it for** any talk where numbers carry the story: research results, policy, economics, health, trends over time, before/after comparisons. It suits scientists, executives and general audiences alike. **Avoid it for** playful or children's content, brand launches, emotional storytelling with no data, and topics that need many equal colours (maps with ten categories, network diagrams).

## Palette
| Role | Hex |
|---|---|
| Paper | `#FFF1E5` |
| Ink (headline, axes, baseline) | `#33302E` |
| Muted text (dek, axis labels, secondary notes) | `#66605C` |
| Key handwritten note | Ink `#33302E`; emphasis rings and the wrong-answer X are claret |
| Gridlines | `rgba(51,48,46,0.16)` |
| **Highlight, one series only** | `#990F3D` (claret); wash under it is `rgba(153,15,61,0.20)` → `0.04` |
| Context series | `#A79E95` lines, `#B9AFA5` fills, `#857D75` their labels |
| "Correct" tick, rarely | `#2E7D4F` |

## Typography
- **Headline:** `700 34–50px Georgia, "Book Antiqua", serif` (hook title up to 92px). Write it as a sentence that makes a claim.
- **Dek:** `400 17–30px Georgia`, muted, one line.
- **Kicker and source line:** small caps, 600 weight, tracked about +0.1em, claret for the kicker, muted for the source. In CSS: `font-variant-caps: all-small-caps; letter-spacing: .1em`.
- **Labels and axes:** `400 13–28px "Segoe UI", Arial, sans-serif`; the direct label of the highlight series is bold claret.
- **Handwritten notes:** `700 22–38px "Ink Free", "Segoe Print", cursive`. Use them for notes only, never for body text or headlines.
- **Hero numbers:** Georgia bold, 84–128px, with a 26–28px sans label underneath.

## Texture and finishing
Flat paper with a barely visible monochrome grain (noise at about 2.5% opacity; in a deck, a static SVG `feTurbulence` overlay at `opacity:.025` is enough), and nothing else: no shadows, gradients (except the claret wash), rounded corners or 3D. Rules do the structuring: a 3px ink masthead rule across the full width at the very top, with a 46×7 claret tab sitting on its left end (top-aligned, so the tab hangs 4px below the rule), a 1px rule above the source line, and a 1.4px ink baseline.

## Shape language and layout
- Wide left margin (about 6.5% of the width). The headline block sits at the top left; the chart takes the middle 55%; the footer rule and source line are at the bottom.
- **Gridlines** are horizontal only. Value labels sit *on top of* the gridline at the left edge (`20`, `40`, … and the unit only on the top one: `80%`). There is no y-axis line.
- **Direct labels** sit at the right end of each line, nudged apart by at least 17px, with a thin connector if a label moved. Never use a legend box.
- **Leaders:** hand-drawn, slightly wobbly quadratic curves with a small open arrowhead, landing exactly on the point they explain. **Rings:** a marker-drawn ellipse that overshoots its start by about 10%.
- Forecasts and estimates: a dashed line plus a lightly shaded band with an italic "Forecast" label.

## Motion grammar
- **Build order = reading order:** the masthead rule draws (0.5 s, ease-out) and the kicker fades in with it (0.3 s). The headline sets line by line with a 10px rise and fade (about 0.6 s each, staggered 0.2 s). Gridlines then rule across from the bottom up (staggered 0.09 s), and the x ticks tick in (staggered 0.035 s). The grey context lines then draw left to right (about 0.9 s, ease-in-out, staggered 0.1 s).
- **The highlight:** the claret line draws left to right over about 2 s (ease-in-out), revealed by a clip, with its wash filling behind it and a small dot riding the tip. **Notes write on** (clip-reveal, left to right) *only once the line has passed them*, with their leader drawing after the text.
- **Emphasis:** the end point pops (a back ease, 0.35 s) and then pulses softly (two expanding rings, 1.4 s period). A claret hand ring (3px) draws around the key number over 0.5 s. A very slow push-in (+1.8% across the whole slide). The source line and its rule fade in last (0.5 s).
- **Transitions:** between sections the page **scrolls** like an online graphic (0.7–0.9 s, ease-in-out). A sticky header with the title and section tabs docks at the top, and the active tab is underlined in claret. Don't use cuts, wipes or fades between sections. In a Reveal.js deck, stack the sections as vertical slides with `transition: 'slide'` so moving down reads as scrolling.
- **Never moves:** gridlines, axes and headlines once they are set. Use no bounces except the end-point pop, and no spins, flips or parallax.

## Data and diagrams
- **Line charts:** one claret series against 1–5 grey context series. The highlight's line is 3.4px; context lines are 1.8px.
- **Bars:** grey, with the bar that matters in claret. Label the values on the bars, not on an axis.
- **Waffle charts** for counts and shares: square cells with 4px gaps, claret vs grey, and a stated key underneath ("each square = 5,000").
- **Hero numeral** in claret serif with a sans label underneath, placed top right beside the headline block or right of the chart. It counts up in step with the line's drawing tip.
- **Process:** a step strip in serif (`Collect → Compare → Decide`), with the inactive steps at 35% ink and the active one in claret with a 3.5px underline. Systems and stages are drawn as ink-outlined boxes with small-caps titles; flows are hand leaders.
- **Honesty:** always a source line, and "Figures are illustrative" when they are.
- **Keep words low:** the headline is the claim and the dek is one line. Use at most 3 handwritten notes per chart, each 6 words or fewer, and a source line. Everything else goes into speaker notes.

## Do / don't
- **Do** make one point per chart, highlight one thing, label directly, start bar axes at zero, and let grey carry the context.
- **Don't** use a second highlight colour, rainbow palettes, legends, 3D, pie charts with more than 3 slices, drop shadows, or icons as decoration.
- **Don't** use any real publication's name, masthead, logo, wordmark or byline (use "Data Desk" or your own name). The salmon paper and claret accent are the look of the genre; keep them.
- **Don't** set paragraphs in the handwritten face.
- **Cliché to avoid:** a headline that only names the topic ("Winter rainfall"). Write the finding ("Winter now brings half the year's rain").

## Apply to my topic
"Build **<topic>** as a motion deck in the Data Infographs: Editorial style (`styles/data-infographs/editorial.md`). Storyboard first: one chart per slide, each headline stating its finding."
