# Bold Type: Kinetic

## The look
A typographic music video in two colours: huge condensed words cropped edge to edge with almost no leading, some filled and some outlined, strobing outline echoes, a slice glitch, and one word filled with a halftone image. The words *are* the picture and they land on the beat. It feels loud, rhythmic and confident.

**Use it for** keynotes and openers, manifestos and principles, launches, campaign and brand-energy moments, short punchy summaries, conference stings and countdowns. **Avoid it for** anything that needs reading time, detailed or multi-series data, calm or sensitive subjects, and audiences sensitive to flashing (drop the inversion flash and the shake for them).

## Palette
| Role | Hex |
|---|---|
| Ground (near-black, slightly warm) | `#0C0C0B` |
| Ink: every word, rule, dot, bar and tag box | acid yellow `#E6FF2E` |
| Text inside a tag or knocked out of an ink block | the ground colour `#0C0C0B` |

Strictly two colours. Echoes are the ink at 7–22% alpha, never a third hue. The only exception is the one-frame flash, which inverts the whole frame for 1/30s.

## Typography
- **Display:** `400 Impact, "Arial Narrow", sans-serif`, capitals, sized by **cap height** and stretched horizontally so the ink spans its box exactly (measured with `actualBoundingBox`, not the advance width). Hero rows: cap 128–300px; page words: cap 150–250px; counters: cap 64px. Rows are 12px apart.
- **Light contrast word:** `400 "Segoe UI Light"`/`"Segoe UI"` at the same cap height, for a small word like a connective set beside a heavy one.
- **Tags, axis titles and the running header:** `700 18–28px Consolas, "Lucida Console", "Courier New"`. The header is 28px with 2px tracking and a double underline (4px full width, 2px at 38%).
- Minimum sizes at 1280×720: headline cap 56, any label the viewer needs 24 (28 for video), key number cap 64. Mono below 24px is texture only (timecodes, section marks).

## Texture and finishing
- **Fill vs outline** (essential): alternate filled words with 2.5–6px mitred outlines. The contrast is the style.
- **Strobe echoes** (essential): 2–3 outline copies trailing the word, each +20–26px right and −4px up, line 1.4–2px, alpha `0.22·(n+1−e)/n`. While a word whips in they stretch out along the motion.
- **Slice glitch:** a 18–30px band at 60% of the cap height is cut and shoved 22–48px sideways, with two thin 2px tick rules beside it.
- **Speed lines:** three horizontal lines knocked out of a filled word at 20%, 24.5% and 29% of its cap height.
- **Halftone fill:** a 45° dot screen (8–9px pitch, dot radius `√b · pitch · 0.62`) masked into one word, held by a 2.4–2.6px outline.
- **Grain:** monochrome noise at 4% over everything, re-seeded 12 times a second.

## Shape language and layout
- Full-bleed rows of type, cropped by the frame edges. No margins for the hero rows; 30–40px for page content.
- **Tags:** an ink box with ground-colour mono text, 8px padding, height = size + 12.
- **Arrows:** heavy 6px rules with a solid 22px chevron head (±0.5 rad), or a filled polygon arrow for big moments. **Loops:** a thick circular arrow.
- **Blocks:** a ground-coloured box with a 3–4px ink frame and a solid ink offset block (6–10px) behind it.
- Nothing is rotated except a 90° vertical tab of knocked-out type.

## Motion grammar
- **The beat grid:** 120 bpm. Every word lands on a beat (0.5s apart); a kick `exp(−6·beatPhase)` pulses the echoes and the slice offset on every beat.
- **Enter:** punch-in, scale 1.4 → 1 (`1 + 0.4·(1 − easeOut)²`, 0.16s). Whip-in from the right, 900px, 0.26s ease-out, trailing echoes. Slam up from 420px below, 0.2s ease-out, then a 6% squash that decays in about 0.1s. A tab wipes up in 0.18s. A word springs open vertically with a back ease in 0.32s, then its halftone develops over 0.5s (bright dots first).
- **Impact:** every slam shakes the camera ±6–7px, decaying `exp(−14·dt)`, with a fresh random offset every 1/30s. Key hits add a one-frame inverted flash.
- **Transitions:** a **slice-glitch tear** (the old scene splits into 9 horizontal bands that fly apart alternately left and right, 0.4s ease-in) or a **whip-pan** (0.3s ease-in-out; old scene out left, new in from the right, each with 3 echo copies at 18%, 60px apart). The opening stack shrinks into the corner header (0.6s).
- **Labels:** tags drop onto their target from 60px above (back ease, 0.25s).
- **Never moves:** the header once set. No fades, blurs, smooth drifts or colour changes; motion is hits and holds.

## Data and diagrams
- **Bars:** solid ink bars alternating with 3px stripe hatching inside a 2px rule, on a 4px baseline. Axis title in mono below; one inverted tag on the top bar with its value. No gridlines.
- **Key number:** a huge condensed numeral (cap 200–250px) with speed lines and the slice, a 6px ink box drawn round it on the hit, and a mono tag naming it. Counters run as condensed numerals with the unit word outlined beside them, echoes behind.
- **Process:** a row of condensed words joined by heavy arrows; the active step is filled and the others outlined, with a loop arrow and a count at the end.
- **Keep words low:** one word per beat, at most 3 words on screen at full size, tags of 1–3 words. If a slide needs a sentence, it belongs in the speaker notes.

## Do / don't
- **Do** crop words with the frame, alternate fill and outline, land everything on the beat, and give one word per scene the halftone.
- **Don't** add a third colour, gradients, drop shadows, rounded boxes, or slow fades.
- **Don't** copy a real music video, album cover, band or label identity, or a film title sequence; build your own words and rhythm.
- **Clichés to avoid:** RGB-split glitches, every word shaking all the time, and stretching a word so far it can't be read.

## Apply to my topic
"Build **<topic>** as a motion deck in the Bold Type: Kinetic style (`styles/bold-type/kinetic.md`). Storyboard first: write the script as one word per beat at 120 bpm and mark which word gets the halftone and which hits flash."
