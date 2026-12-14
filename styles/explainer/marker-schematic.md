# Explainer: Marker Schematic

## The look
A dark, calm schematic that explains how a system behaves. One bright pink hero tile sits inside a framed track (a double rail with cross-ties) whose labelled gates mark where things enter, get checked and leave. Beside it, a dark panel runs a live mini-demo: a chat, a code snippet, a checklist, a comparison. Headings and labels are chunky marker capitals; the demo UI is clean and plain. Motion is quick and economical. Each beat builds in a fraction of a second and then **holds**, either frozen or with one small idle loop (marching dashes, typing dots, a tag drifting at a gate), until the presenter clicks.

**Use it for** how-it-works explainers about systems, flows, rules and checks: software behaviour, policies, approvals, security, onboarding to a process, developer and operations audiences, and short social clips (it is native to 9:16). **Avoid it for** emotional or human stories, data-heavy results (use a chart style), luxury or warm brand tone, and print handouts, where the dark ground and the motion carry most of the meaning.

## Palette
| Role | Hex |
|---|---|
| Ground (full bleed, never a gradient) | `#0A0A0A` |
| Demo panel / raised card | `#1C1C1F` / `#262629` |
| Ink (text on dark, light bubbles) | `#ECECEC`; muted labels `#9A9A9A` |
| Idle track and gates, inactive lines | `#5A5A5A` |
| **Active accent**: the live track segment, key word, "on" pill, emphasis | amber `#F8B737` |
| **Hero tile** | face `#FE6C9D`, extruded side `#8D3854`, inner window `#2B131A` |
| Wrong, blocked, over the limit | red `#EF7071` |
| Second actor (a reviewer, another service), used rarely | cyan `#52A9C0` |

Amber is the only accent that moves around; pink belongs to the hero alone. At most one amber thing should be "live" at a time; the rest of the schematic goes grey while the panel has the focus.

## Typography
- **Marker capitals** for titles, labels, gate names and pills: `700 "Comic Sans MS", "Segoe Print", cursive` with `font-variant: small-caps` and `letter-spacing: -.01em`. It reads as a thick hand-lettered marker; never set it in plain lowercase.
- **Title:** 40–48px, two lines, the second line amber. **Gate and object labels:** 20–24px. **Pills:** 17px on a light grey (`#D0D0D0`) or amber fill with near-black text.
- **Demo UI:** `"Segoe UI", Arial, sans-serif` at 17–20px (chat bubbles, panel headers 600 at 17px muted). **Code:** `Consolas, "Cascadia Mono", monospace` at 18px. **Big comparison numbers:** Segoe UI 700, 40–56px.
- Minimum 17px at 1280×720. Never more than one marker heading per screen.

## Texture and finishing
- Flat and clean: no grain, no glow, no gradients. Depth comes from one trick only: the hero tile's hard **offset extrusion** (`box-shadow: 9px 9px 0` in the darker pink).
- Panels and bubbles have 12–16px radii and no borders. Notes and assumptions sit in a **dashed outline box** (2px ink, 9/6 dashes) whose dashes march while the beat holds.
- Lines are thin and white or grey (1.5–2px) with small arrowheads; the track is the only heavy line.

## Shape language and layout
- **Track:** a double rail (two 3px lines) with cross-ties every ~28px, drawn as a closed frame around the hero or as a route between objects. **Gates** are short bars with a round hinge dot at each end; they light amber when used, swing open about one hinge to let a tag through, and turn red when they block.
- **Hero tile:** a rounded square in pink with a dark inner window holding a 1–3 character code or a simple glyph; short pin ticks on its edges are optional for "component" subjects. Name it in a small marker label underneath.
- **Tags:** small light-grey pills ("CODE", "REQUEST") that travel along the track.
- **Icons:** simple white line glyphs (a person, a cylinder for storage, a key, a document) and a small pink round avatar for the system's side of a chat. No illustrations or photos.
- **16:9 layout (1280×720):** title top left; the schematic fills the left 50–55% (frame about 400×390 with gate labels outside it); the demo panel sits on the right (about 520×500 at x 690). Intro beats can use the full stage with the hero centred. **9:16 variant:** schematic on top, panel underneath, as in the source format.
- Corners keep clear, with no logos or watermarks.

## Motion grammar
Timings below were measured on the reference at 10–25 fps.
- **Rhythm:** beats of 2–6 s (about 4 s typical). About 40% of the running time is a **hold**, where the frame is frozen or only one small loop moves. Builds are short, so the eye always knows where to look.
- **Enter:** words fade in over 0.2 s (the second title line 0.2 s after the first). The hero fades and scales up from 92% in 0.25 s, with its label 0.3 s later. Pills and badges **pop** in 0.35 s with a clear overshoot (`back.out(2.2)`). Chat bubbles **rise** 14px and fade in over 0.28 s. Text in an input **types** at about 13 characters per second.
- **Track draw-on:** one side every 0.4 s, linear, clockwise from the top left. Gate labels pop once their side is drawn.
- **Focus moves:** whatever stops mattering dims to about 30% in 0.3 s and turns grey; the new focus lights amber or pops in on top. The schematic persists across beats while the panel content swaps.
- **Counters:** step through values every 0.2 s with a quick cross-fade; the final value turns amber.
- **Verdicts:** a red outline or a red pill appears on the bad item, the gate that blocks turns red, and two numbers face off (`3 days > 48 h`) with the wrong one in red.
- **Scene change:** fade the whole frame to the ground in 0.2–0.3 s, then build the next scene from black. No camera moves, wipes or slides.
- **Hold-loop until advance (the signature):** when a beat finishes building, at most one idle loop runs until the next click:
  - marching dashes on a note box (one dash plus gap every 0.25 s);
  - three typing dots bouncing in sequence (about a 0.6 s cycle);
  - a tag drifting back and forth at a gate (about 25 px/s).
  The click first **settles** the loop in about 0.15–0.2 s (dots fade out, the tag returns to rest), then plays the next build. In Reveal.js each click is a fragment. Keep one `LIVE` loop: `fragmentshown` kills it, plays its `rest()` tween, runs the next step's enter timeline and, when that ends, starts the step's loop with `repeat: -1`. Going backwards rebuilds the step instantly, with no animation. A fast click finishes the unfinished build silently first, so loops never pile up. `rest()` only stops motion: anything a later step relies on (for example, hiding the typing dots) belongs in that step's enter.

## Data and diagrams
- **Checklists:** numbered rows in marker capitals ("1 Right locker?") with a pill verdict at the end (amber "Yes", red "No"); rows rise in 0.3 s apart.
- **Comparison:** two big numbers with a marker ">" between them, the failing one in red; at most one pair per screen.
- **Rules and config:** a dashed note box, or a 2–3 line code card (`#1C1C1F`, window dots, monospace) with an amber highlight bar sweeping behind the line that matters.
- **Flows:** the track is the diagram. Route segments light amber in order, and tags ride along them. Use thin white arrows for side branches (to a storage cylinder, to a person).
- **Keep words low:** a title of up to 6 words; labels of 1–2 words; one chat line or one rule per beat; a checklist of up to 3 rows. The explanation goes in speaker notes; the screen shows the system doing it.

## Do / don't
- **Do** keep one hero, one live accent and one idle loop at a time; let holds be still; show behaviour with a tiny realistic demo rather than describing it.
- **Do** keep the schematic in place across beats and move the focus with dim, light and pop.
- **Don't** add gradients, glows, grain, 3D, drop shadows other than the hero's offset extrusion, or decorative motion during holds.
- **Don't** use any channel's or company's name, logo, watermark or wordmark, and don't copy a real product's chat UI or brand colours; the panel is a generic, unbranded mock.
- **Clichés to avoid:** a padlock for "security", a brain or robot for "smart", a spinning gear for "process", and "Let's dive in!" captions.

## Apply to my topic
"Build **<topic>** as a motion deck in the Explainer: Marker Schematic style (`styles/explainer/marker-schematic.md`). Storyboard first: name the hero, the track and its gates, and, for each beat, its build, its hold (frozen or which idle loop) and the click that resolves it."
