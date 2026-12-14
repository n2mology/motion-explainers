# Editorial: Collage Essay

## The look
The "animated video essay" collage: warm grainy paper, archival halftone prints with torn white borders and soft shadows, newsprint clippings, masking tape, flat red and black colour blocks, and big cut-out condensed headlines. A yellow highlighter sweeps the key phrase and a red felt marker rings the key detail. It feels like an argument built by hand on a desk.

**Use it for** history and origin stories, civic or cultural questions, "how we got here" narratives, argument pieces and research summaries for general audiences. **Avoid it for** product launches, children's content, live-data dashboards, many-part technical diagrams, and anything that must look brand-new.

## Palette
| Role | Hex |
|---|---|
| Paper (background) | `#F0E9D9` |
| Ink (type, lines, black blocks and strips) | `#1A1816`; light type on ink strips `#F3EFE5` |
| Red (the colour block, marker, pins, error) | `#B8483A` |
| Card stock (strips, chart and number cards) | `#F5F1E7`, with a faint blue grid `rgba(70,90,110,.13)` every 20px |
| Newsprint clippings | `#E9E1CB` |
| Kraft paper (a tray for groups) | `#C9A878` |
| Print border | `#F8F5EE` |
| Halftone duotone | ink `rgb(30,27,25)` on paper `rgb(238,231,214)` |
| Highlighter | `rgba(255,226,38,.84)`, multiplied |
| Masking tape | `rgba(228,216,186,.8)` |
| Shadows | `rgba(40,28,15,.4)` |

Prints are always monochrome halftone; colour comes only from the red block, the marker and the highlighter.

## Typography
- **Cut-out headlines and big numbers:** `400 Impact, "Arial Black", sans-serif`, all caps, 74–112px for headlines and 150–170px for the key number, on a paper strip (card, or ink with light type). One strip per line, each a little rotated (±0.025 rad).
- **Labels and kickers:** `600 "Bahnschrift Condensed", "Arial Narrow", sans-serif`, caps, 22–40px, on small ink strips or straight on a card.
- **Clipping headlines and decks:** `700 26–58px "Baskerville Old Face", Georgia, serif`; italic decks in `italic 19px Georgia`. Body text on clippings is unreadable "greeked" 10px filler, never real paragraphs.
- **Minimums at 1280×720:** headline 74, labels 22, key number 150.

## Texture and finishing
All essential; together they are the look:
- **Paper fibre:** a fixed sheet of short curved fibres and warm specks, multiplied over the background (100%) and over every cutout (35–55%).
- **Torn edges:** cutouts have 1–3 ragged sides (amplitude 5–9px) and straight scissor-cut sides. Prints get a 12px white border.
- **Shadows:** each cutout gets a soft drop shadow (blur 15, offset 4/8, 40%) plus a tight contact shadow (blur 2, 25%).
- **Halftone prints:** a greyscale scene becomes a coarse 45° dot screen (cell 3.4–4.6px), 38% mixed with flat tone, contrast 1.25, a vignette and ±0.11 grain.
- **Film grain:** a 256px noise tile at 26% in overlay, re-rolled on each 12 fps step, plus a warm multiply vignette (strength 0.24–0.32).
- **Depth of field:** one foreground clipping, blurred 5px, crosses a corner.

## Shape language and layout
- Layered, slightly rotated paper rectangles, taped at the corners. No rounded corners, icons or vector illustration.
- A **colour block** (red or ink, full height, one torn edge) takes about 40% of the frame, usually right. Prints, clippings and strips straddle its edge.
- Recurring pieces: a taped halftone print, a newsprint clipping with a highlighted deck, headline strips, a grid-paper card for charts, a flat map card with a dashed route and a red pin.
- **Depth:** five or more parallax planes, from the paper (moves at 0.2 of the camera) to a blurred foreground clipping (1.6).
- **Grid:** loose, but keep a 40px margin and stagger the headline strips (second strip offset right by about 100px).

## Motion grammar
- **Two clocks.** Cutouts move on **12 fps steps**; the camera, highlighter and marker move smoothly.
- **Enter:** each cutout lands in **four stepped frames**. A *drop* scales 1.16 → 1.05 → 0.985 → 1 while rotating 0.05 → 0. A *slide* comes from off the sheet in 300 → 110 → 26 → 0px. Labels follow their item 0.17s later; tape appears 0.1–0.3s after the item.
- **Camera:** a slow continuous push (+4–5.5% zoom per scene) with drift of 5–12px/s; a push-in to about 1.4× over 0.7s (ease-in-out) to focus on a detail.
- **Transition:** a **whip pan**: the camera accelerates (cubic) for about 0.3s, the cut hides at peak speed under a directional blur (up to 22px), and the new scene decelerates in over 0.4s. Alternatively a new paper sheet slides up over the old one on steps (0.23s).
- **Emphasis:** the highlighter sweeps left to right (0.3–0.45s); the red marker rings a detail (0.4–0.5s, overshooting its start by 12%) or crosses it out (two strokes, 0.25s). A ticked answer is drawn in ink.
- **Exit:** pull the cutout off on steps, cover it, or whip away.
- **Never moves:** the paper texture and the colour block's edge. No fades, bounces, spins or smooth tweens on cutouts.

## Data and diagrams
- **Charts** sit on a taped grid-paper card: ink axes 2.5px, faint gridlines, labels in condensed caps. The series is a **red marker line** (5px) that draws on, with small ink dots and a red pin riding its tip.
- **Key number:** Impact 150–170px on a torn card, with the yellow highlighter swept under it or a red marker ring. Counters step at 12 fps.
- **Process diagrams:** prints or clippings joined by thin ink route lines (dashed 10/7, 3px) with a small filled arrowhead; ink label strips name the steps; red dashed lines carry an error or feedback.
- **Keep words low:** one cut-out headline (2 strips, 6 words or fewer) per scene, labels of 1–2 words, and one highlighted phrase. Clipping body text is greeked texture, not content. Spoken narration and speaker notes carry the argument.

## Do / don't
- **Do** build everything from paper you could hold, keep the 12 fps stepping, and let one highlight and one red mark direct the eye.
- **Don't** copy a real publication's or channel's trade dress: no mastheads, logos, real newspaper names, or their exact fonts and colours. Invent your own kicker and section names.
- **Don't** use real archival photos you have no rights to; build scenes from simple greyscale shapes and halftone them.
- **Don't** use smooth tweens or fades on cutouts, colour photos, rounded corners or drop shadows on type.
- **Clichés to avoid:** a ransom-note headline of mixed letters, "BREAKING NEWS" banners, and a coffee-ring stain on every slide.

## Apply to my topic
"Build **<topic>** as a motion deck in the Editorial: Collage Essay style (`styles/editorial/collage-essay.md`). Storyboard first: for each scene, name the paper pieces on the desk and the one phrase the highlighter sweeps."
