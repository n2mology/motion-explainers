# Bubble: Glass UI

## The look
Frosted-glass interface panels floating over a dark violet night lit by big, soft colour blobs. Each panel genuinely blurs what drifts behind it, so the frost shimmers as the blobs move. Thin light rims, a diagonal sheen and fine grain make the glass physical; crisp white type sits on top. Modern, calm and premium.

**Use it for** product and service walkthroughs, dashboards and metrics, feature overviews, digital strategy, onboarding, and any system explained as connected panels; business, tech and general audiences. **Avoid it for** sombre or historical topics, dense tables, figures that need exact colour encoding, and bright rooms (the look needs a dark screen).

## Palette
| Role | Hex |
|---|---|
| Base gradient (also corner pools, glass under-fill) | `#0C0A24` → `#170F3A` |
| Blobs: light behind the glass, screen-blended, alpha 0.85 → 0.47 → 0 | violet `#7A2BFF`, magenta `#FF2BD6`, orange `#FF7A1A`, blue `#2B6BFF`, cyan `#00D1FF`, coral `#FF4D6D` |
| Orbs: crisp spheres on the backdrop (highlight / mid / rim) | `#FFD2F4` `#FF4FC1` `#6A1497`; `#C7F2FF` `#3AA0FF` `#1A2A8A` |
| Text | white; secondary white at 0.65–0.78; headline last line and hero numbers fade to blush `#FFC6F0` |
| Good / growth | mint `#4DFFA6` (with cyan in ring gradients) |
| Wrong / warning | alert `#FF3B5C` |
| Live dot | ice `#B7F5FF` |
| Highlight pills, primary bubbles | violet → pink gradient `#8A5BFF` → `#FF4FC1` |

Colour lives *behind* the glass. Foreground marks stay white; mint and alert are signals only.

## Typography
- One family: `"Segoe UI", Tahoma, Arial, sans-serif`. Weight 800 resolves to Segoe UI Black or Bold.
- **Headline:** 800, 56–60px, 2–3 short left-aligned lines, the last in the white → blush gradient.
- **Hero numbers:** 800, 64–72px, white → mint once final. **Panel titles:** 600, 21px, uppercase, white 0.78. **Pills:** 600, 16–22px. **Secondary lines:** 400, 18px at 0.68.
- Minimum 16px for anything the viewer must read. Text always sits on glass or the dark base, never on a bright blob.

## Texture and finishing
All essential; without the real blur it is just a translucent box.
- **Backdrop blur:** each pane redraws the backdrop blurred **26px, saturate(150%)**, clipped to its shape. A pane over a pane re-blurs the composited frame at **18–20px**.
- **Tint:** white gradient, tint + 0.08 top-left → tint × 0.5 bottom-right (0.09 panels, 0.12 chips).
- **Frost grain:** a 160px speck tile at **22%** in each pane; the same tile at **5%** over the backdrop dithers the gradients so they don't band.
- **Sheen:** diagonal white 0.16 → 0.04 across the top-left 45%, then a hard stop.
- **Rim:** 1px, brightest top-left (0.65), fading to 0.08, rising to 0.32 at bottom-right. Soft shadow: blur 50, offset 20, `rgba(8,4,30,0.45)` (chips 34).
- A faint 48px grid (white 0.035) and dark pools in two corners keep negative space.

## Shape language and layout
- Soft geometry: panels radius **28**, chips **18–24**, pills fully round, takeaway bar **42**. No line heavier than 1px except connectors and charts.
- **Components:** big frosted panel with an uppercase title at (28, 44); stat chips (icon tile, number, label) overlapping a panel edge; label pills; message bubbles with one tight tail corner (18 / 4); 6px progress bars in the violet → pink gradient.
- **Connectors:** 3px gradient curves, 14px glow, a filled arrowhead, light beads travelling along.
- **Layout:** headline on the left third (x ≈ 76), main panel right, one or two chips overlapping it; 60px+ from the frame edge. For a longer story, place panels side by side on one wide dashboard and move the camera.

## Motion grammar
- **Enter:** blobs bloom first (0.9s, staggered 0.12s). Panels rise 40px and fade in over **0.6s, cubic ease-out**; the title follows 0.2s later. Headline lines rise 64px out of a clip mask, 0.55s each, staggered 0.12s. Chips slide 40px in (0.6s); pills pop from 85% scale.
- **Bubbles:** scale from the tail corner with a back ease (0.4s), then type in about 0.4s per line after a pulsing three-dot indicator.
- **Transition:** the camera glides across the dashboard (about 1s, cubic ease-in-out), zooming to about 1.35× per panel; blobs parallax at 0.35× so panels re-frost as they move. End with a pull-back to the whole board.
- **Emphasis:** the hero number swells 12% over 0.35s with a fading glow; a ring expands 10 → 50px off a chart's last point (0.8s); a wrong answer shakes ±6px for 0.4s with a pulsing alert rim. Rings and sparklines draw on over 0.7–0.9s.
- **Exit:** a takeaway glass bar rises 30px at the bottom (0.5s).
- **Always drifting:** blobs ±30/20px on a slow sine (0.5 rad/s); beads at 0.7 laps/s. **Never moves:** set type, the panel layout, the grid. No spins, flips or hard cuts.

## Data and diagrams
- **Line charts** inside a panel: 4 gridlines (white 0.12), a 3px mint line with a 12px glow, a mint wash (0.35 → 0), 4px white dots and a 7px glowing end dot, drawn left to right.
- **Rings:** 6px track (white 0.15), round-capped mint → cyan arc. **Sparklines** (2px) sit in chips beside a number and a mint `▲ 18%`.
- **Key number:** 800 type in a glass chip with a one-line label; counts up, turns mint, swells.
- **Process:** panels as stages joined by glowing connectors with beads; numbered pills (`1 Collect`, `2 Check`, `3 Ship`) on the connectors; an orange → alert return connector for feedback or failure.
- **Keep words low:** one panel = one idea with a 1–3 word title. Headline ≤ 7 words, chip label ≤ 4, pill 1–3. Explanation goes in speaker notes, never in a chat bubble.

## Do / don't
- **Do** keep colour behind the glass, foreground marks white, every pane truly blurred, and the blobs drifting.
- **Don't** fake glass with flat translucent white over a plain background, stack more than two layers, or set text on bright blobs.
- **Don't** copy any real operating system's or app's chrome: no traffic-light window buttons, phone status bars, dock or taskbar replicas, real assistant or product names, or logos. Invent neutral labels; evoke the genre.
- **Clichés to avoid:** sparkle-star glyphs, a fake chat on every slide, blob soup with no dark negative space, glow on everything (keep it for connectors and the key number).

## Apply to my topic
"Build **<topic>** as a motion deck in the Bubble: Glass UI style (`styles/bubble/glass-ui.md`). Storyboard first: lay out every idea as one panel on a single wide dashboard and plan the camera path across it."
