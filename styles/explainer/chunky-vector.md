# Explainer: Chunky Vector

## The look
Flat-vector science illustration set in deep space: a navy-to-violet sky, soft nebula glows, twinkling stars and four-point sparkles. Shapes are chunky and outline-free: rich gradient balls with flat crescent shadows and a thin rim light, banded ringed planets, rounded pills and fat dotted arrows. Everything pops in with a gentle overshoot and drifts with parallax. **Space is the natural default setting**; when the topic lives somewhere else (a cell interior, an ocean, a city at night), swap only the sky for that setting and keep the shapes, ramps, highlight and finish. It feels warm, curious and optimistic, like a big idea explained to a smart twelve-year-old.

**Use it for** science and "how does it work" explainers, scale (tiny to huge, few to millions), systems and cycles, onboarding, public talks, school audiences and anyone who needs wonder before detail. **Avoid it for** board or legal decks, sober financial or medical results, dense data, and serious or tragic subjects, where the cuteness will undercut you.

## Palette
| Role | Hex |
|---|---|
| Sky gradient (top-left → bottom-right) | `#090B2C` → `#18134F` → `#3A1A6C` |
| Nebula glows | violet `#7B34C6` (34%), blue `#2448B4` (40%), purple `#4A2A9C` (16%) |
| Stars | `#FFFFFF`, `#CFE4FF`, `#FFE9C7`, `#DCCBFF`; sparkle halo `#BFA8FF` |
| Ball ramps (light, mid, shadow) | teal `#A4FBEF` `#3CCBDC` `#1D64B0`; orange `#FFCC7A` `#FF8D3F` `#D24A2A`; magenta `#FFA0C4` `#DE4B93` `#4E1670` |
| Ring bands | `#FFD27A`, `#FF9F5A` |
| Highlight (key word, key number, main label pill) | `#FFD23F` yellow |
| Arrows and flow | `#7FF0FF` cyan; secondary text `#BFE9FF` |
| Kicker pill | `#FF5D8F` pink with white text |
| Wrong / right | `#FF3B5C` red / `#38E08E` green, each as a glowing badge |
| Pill text, shadows | ink `#141846`; long text shadow `rgba(10,8,46,.55)` |
| Character skin (optional) | any ball ramp, or warm tan `#FFE9BE` `#ECB676` `#B4723C`; eyes `#FFFFFF` with pupil `#141638` |

The navy-violet sky, the warm teal/orange/magenta balls and the yellow highlight are the genre's look; keep them, or stay near them. For another setting, change only the sky gradient and its three glows (an ocean, for example: `#04213A` → `#0A3D63` → `#11607E` with glows `#1FA3C4`, `#2448B4`, `#3CCBDC`) and drop the stars for 60 soft drifting motes.

## Typography
- One family, always heavy and round-feeling: `"Segoe UI", Verdana, sans-serif` (900 maps to Segoe UI Black). `700 "Berlin Sans FB"` (installed with Office) is a friendlier first choice for headlines, with the Segoe UI stack as fallback.
- **Title words:** `900 64–74px`, one word may be yellow. **Key number:** `900 120–150px`. **Takeaway line:** `900 68px`. **Pills:** `900 22–34px`. **Secondary labels:** `800 26–38px` in `#BFE9FF` (`C.soft`).
- Every text gets a **long shadow**: the same string in `rgba(10,8,46,.55)` offset by (0.03, 0.07) × its size. No outlines, no italics.
- **Minimums at 1280×720:** headline 44, every label the viewer must read 26, key numbers 96.

## Texture and finishing
- **Print finish (essential):** an overlay-blended pass over every frame: a static soft mottle at 12% and a 256px grain tile at 9%, shifted 24 times a second. It kills gradient banding and makes the flat vector feel printed.
- **Glows (essential):** radial gradients (full at the centre, 40% at 35% of the radius, zero at the edge) behind planets (1.7× radius, about 30%), key numbers, arrows' data dots and badges.
- **Shading recipe (essential):** every round thing is a three-stop gradient lit from the upper left, two stepped flat shadow crescents (50% and 22% of the shadow colour) and a thin white rim crescent at 42%. No outlines anywhere.
- Planets get faint horizontal bands and a thin bright atmosphere on the lit limb.

## Shape language and layout
- Circles, capsules and soft curves; corners fully rounded. Lines are fat (7–9px) with round caps; arrows are **dotted** (dots 1.9× the line width apart) on smooth cubic curves with a rounded triangle head.
- **Recurring components:** ringed planets (ring split into back and front halves around the ball); label **pills** with a soft drop, a glossy strip and an optional pointer; round **badges** with a tick or a cross; and, as an option, **round friendly characters with big white eyes** (a dark pupil, two catchlights, a blink every 3.3 s). Bodies are a shaded ball with one or two features, such as small ears, a tummy patch or a sprout; one character can guide the story, or a crowd of them can stand for many items. Invent your own every time.
- **Layout:** one hero object fills the centre or a third; a big planet anchors a corner, partly off-frame; a small header pill docks top left once the title has shrunk. Keep 60px margins for text; art may bleed.

## Motion grammar
- **Enter:** everything pops with a back overshoot (strength 1.5; 1.2 for big objects, 2–2.2 for badges) over 0.3–0.4 s. Title words pop one by one, 0.13–0.16 s apart, rising 40px.
- **Idle life:** objects bob (6–10px, about 2 rad/s), stars twinkle, glows pulse, distant planets drift a few px per second; parallax by depth.
- **Camera:** smooth moves through **scale**: an opening pull-in from about 2.8× over 1.4 s (ease-out), zooms interpolated exponentially with ease-in-out (1.25 s from close-up to galaxy-wide).
- **Transitions:** a giant foreground planet sweeps across the frame as a wipe (0.9 s, ease-in-out), or the camera dives into a glowing object: a radial whiteout over 0.5 s that blooms out into the next scene (zoom 2.3× → 1 over 0.7 s).
- **Emphasis:** the key number pops (+22% over 0.35 s), turns yellow, a 12-ray flare rotates slowly behind it, and 18 sparks burst out.
- **Never moves:** text once it lands (except its pop), the sky gradient. No linear motion, no hard cuts, no spins of text.

## Data and diagrams
- **Bars:** fat capsules with a yellow-to-orange gradient (`#FFE680` → `#FF8D3F`) and an offset dark shadow; they grow with a back pop, staggered.
- **Gauge:** a planet's ring doubles as a progress bar: a violet track with a warm gradient fill sweeping round, flashing white when it lands.
- **Counts and scale:** many items become a field of glowing dots, then a spiral galaxy as the camera pulls back; a pill states the key ("1 dot = 1 unit").
- **Process:** 3–4 pills around a circle joined by dotted arcs; the active pill bumps up 8%. Flows are dotted arrows with glowing dots riding them.
- **Keep words low:** one pill = 1–3 words; at most one headline and one number on screen; a takeaway of two short lines. Characters and motion carry the story; the explanation goes in speaker notes.

## Do / don't
- **Do** start in space unless the topic lives elsewhere, shade every round shape with the crescent recipe, overshoot every entrance, keep the grain on, and, if a guide helps, give the story one lovable big-eyed character.
- **Don't** add outlines, sharp corners, flat black shadows, photographs, realistic textures or thin hairline type.
- **Don't** use any studio's or channel's name, logo, wordmark or title cards, and don't copy its specific named mascots or characters. Invent your own characters. The space setting, the palette and big-eyed round characters are the genre's look; keep them.
- **Clichés to avoid:** a lightbulb for "idea", a rocket for "launch", a brain for "thinking", and stars that never twinkle.

## Apply to my topic
"Build **<topic>** as a motion deck in the Explainer: Chunky Vector style (`styles/explainer/chunky-vector.md`). Storyboard first: pick the setting (space unless the topic lives elsewhere), whether a big-eyed character guides it, and one big camera move through scale for each beat."
