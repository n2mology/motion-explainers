# Retro: Synthwave Outrun

## The look
An 80s night-drive poster: a magenta grid highway runs to a striped sunset between wireframe mountains, under an italic chrome title and a hot-pink neon script, all soaked in bloom and faint scanlines. The world never stops moving; the grid always rushes toward you.

**Use it for** launches and keynotes with swagger, roadmaps, growth and speed stories, music, games, nightlife and team kick-offs. **Avoid it for** sober research, health, compliance, grief or crisis topics, dense data, and bright rooms where the glow washes out.

## Palette
| Role | Hex |
|---|---|
| Sky, top to horizon | `#05021A` → `#1C0640` → `#5A0F6E` → `#C41A7E` → `#FF4FA0` |
| Sun, top to bottom | `#FFF6A0` → `#FFD23F` → `#FF8A3D` → `#FF3D7F` → `#D4147F` |
| Floor / road | `#2A0838` → `#12041F` → `#07010F`; road `#1A0830` → `#0B0418` |
| Grid lines | magenta in three passes: `rgba(255,30,170,.12)` halo, `rgba(255,50,190,.35)` glow, `rgba(255,150,230,.9)` core |
| Road edges, axes, neutral labels | cyan `#4FF3FF` |
| The highlight series, arrows | hot pink `#FF4FD8` |
| Labels that must pop, rings | yellow `#FFE066` |
| Secondary labels and series | violet `#B9A2FF` |
| Neon script | `#FF2FB6` |
| Wrong / right, rarely | `#FF3D7F` / `#5CFFB0` |
| Mountains | fill `#120531` → `#320D59` by height, wire `#B02CFF`, cyan wire on the peaks |
| Chrome lettering | `#0E2A6B` → `#3D7FD6` → `#D9F2FF` → `#FFFFFF` ‖ `#2A0A2E` → `#5A1D3A` → `#D0602A` → `#FFC06A` → `#FFF1C8`; outline `#12032A` |

The ‖ is a hard horizon at 50% inside each letter: sky above, sunset below. That break is what reads as chrome.

## Typography
- **Chrome titles and key numbers:** `800 56–104px "Century Gothic", Bahnschrift, "Arial Black", sans-serif`, letter-spacing 4px, sheared by `-0.22` (fake italic). Headlines at least 56px; key numbers 92px or more.
- **Neon labels:** `700 26–28px` in the same stack, drawn as tubes (below). Never below 26px.
- **Script:** `700 46–76px "Segoe Script", "Ink Free", cursive`, rotated −0.06 to −0.09 rad. One line per slide.

## Texture and finishing
- **Neon triple pass (essential):** every glowing line is stroked three times additively: 5× width at 18%, 2.2× at 45%, then a white core at 0.7×. Tube lettering: a dark backing, glows of 22px and 8px, then a thin light core stroke.
- **Bloom (essential):** a quarter-resolution copy blurred 4px, screened back at 30% (55% on a hero frame).
- **Scanlines (essential):** 1px black lines at 12% every 3px, rolling (offset `floor(t·20) mod 3`).
- **Grain:** monochrome, 4% (±5 levels), re-seeded 12 times a second.
- **Vignette:** violet-black `rgb(6,0,20)` to 50% at the corners.
- **Atmosphere:** 220 twinkling stars, a horizon flare (2.5px line, white-pink at the centre fading to the sides), and a pink halo around the sun.

## Shape language and layout
- **One-point perspective:** horizon at y=438, vanishing point at x=640. The sun (radius 176, centre 640,352) sinks into the horizon; its stripes thicken downward.
- Lines are neon tubes with round caps and joins; arrowheads are two 16px strokes at ±0.5 rad. Chrome has a 14-step pink-to-black extrusion down and to the right.
- **Recurring components:** chrome title, neon tube words (unlit = faint outline), a dashboard HUD (dark trapezoid on the bottom 180px, cyan neon edge, brushed-metal streaks), an odometer, synth knobs.
- **Layout:** the title is centred in the sky above the sun; content flanks the sun on the left and right thirds of the sky (y 200–430) or sits on the dashboard. Keep the road and the sun's centre clear. Margins 60–70px.

## Motion grammar
- **Enter:** stars blink in over 1.4s; the horizon line opens from the centre (0.5s); the grid races out from the horizon to the camera (0.95s, ease-in-out); the sun rises 300px (1.6s, ease-out); mountains grow (1.3s, ease-in-out).
- **Title slam:** chrome scales from 2.6× to 1× in 0.45s (cubic ease-out) and lands with a pink flash that decays at about `e^(−7t)`. A diamond glint sweeps across it (0.75s, repeating every 2.2s).
- **Neon strike:** tubes turn on with a fixed 32ms flicker pattern `1,0,1,.3,0,1,1,.5,1,1` (0.32s), never a fade.
- **Always moving:** the grid scrolls toward camera at 7 units/s, sun stripes drift up 10px/s, stars twinkle.
- **Transition:** the camera tilts up 300px into the sky (0.7s, ease-in-out) for a new scene and back down (0.5s). The HUD slides up from below (0.4s, ease-out). The title shrinks to half size and glides into a corner (0.6s, ease-in-out), where it stays as a header.
- **Emphasis:** a yellow neon ellipse snaps on with a back ease (0.3s), a glint on the chrome, and a 0.35s red flash for a wrong answer.
- **Exit:** tubes switch off (0.2–0.25s fade), objects shrink into the vanishing point with an ease-in (0.3s).
- **Never moves:** the horizon line, the vanishing point, the sun once it has risen, and a docked title.

## Data and diagrams
- **Line charts live in the sky:** faint cyan gridlines (18% alpha), axes as a cyan neon stroke, the highlight series in hot pink with a pink wash (22% → 0) under it and a glowing white head while it draws.
- **Bars:** neon outlines (violet for context, hot pink for the one that matters) on a cyan baseline.
- **Key number:** chrome numerals, a neon label above, a yellow ring when it lands. **Counters:** an odometer: a chrome bezel, cyan glowing digits on dark drums, the last digit rolling.
- **Process:** a row of tube words joined by small violet arrows; all unlit except the active step, which strikes on in hot pink. A loop returns under them.
- **Settings:** synth knobs with an 11-dot arc that turn when values change.
- **Keep words low:** a chrome headline of 1–3 words, one script line of 4 words at most, labels of 1–2 words. One number per scene. Everything else goes in speaker notes.

## Do / don't
- **Do** keep the horizon and sun as the anchor, use chrome only for the headline and the key number, and strike neon on rather than fading it.
- **Don't** pile on chrome, use flat white text, light backgrounds, drop shadows, or more than three neon colours in one scene.
- **Don't** copy real trade dress: no arcade-racer title or logo, no named sports car silhouette, film poster, album cover or band name. The genre words are fine; the marks are not.
- **Clichés to avoid:** palm trees plus a sports car on every slide, VHS tracking glitches everywhere, "RAD" or "TOTALLY" captions, and laser-grid text.

## Apply to my topic
"Build **<topic>** as a motion deck in the Retro: Synthwave Outrun style (`styles/retro/synthwave-outrun.md`). Storyboard first: a 1–3 word chrome headline per scene, with what rides the road, what lights up in the sky and what reads on the dashboard."
