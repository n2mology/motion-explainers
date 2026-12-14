# Anime: Kawaii

## The look
Flat 2D cute-anime illustration: chunky rounded shapes in strawberry-milk pink, mint, butter, lavender and sky, all inked with one soft plum outline of even weight, one cel-shadow tone and a small white shine, on drifting polka dots, stars and hearts. A small mascot with big glossy eyes and blush marks acts each idea out, and everything bounces.

**Use it for** friendly onboarding, children's and family content, wellbeing, playful product tours and light talks where warmth beats gravitas. **Avoid it for** bad news, safety incidents, grief, legal or medical risk, board-level finance and dense technical data: it makes everything feel cheerful.

## Palette
Each hue comes in three steps: a **base** fill, an **S** cel-shade one step darker, and a **D** saturated accent for arrows, numbers and lettering outlines.

| Role | Base / Shade / Deep |
|---|---|
| Pink (default lettering outline, hearts) | `#FFBFD2` / `#F597B7` / `#FF6F9C` |
| Mint (correct, growth) | `#BFF0DC` / `#86D6B9` / `#3FB98E` |
| Butter (stars, badges, the key-number burst) | `#FFF0A6` / `#F5D06A` / `#FFD84D` |
| Lavender (axes, secondary labels) | `#DED2FF` / `#B7A2F2` / `#8F74E6` |
| Sky (neutral items, sweat drop) | `#C6E7FF` / `#8CC6F2` / `#5AA9EA` |
| Mascot body | cream `#FFFAF4`, shade `#E4D8F6` |
| Outline, always | plum `#5A3659`; eyes and mouths in `#3B2342` |
| Wrong / alert | `#FF6B8A` |

Backgrounds (base / dots): pink `#FFE7EF`/`#FFD3E1`, mint `#DDF6EC`/`#C4ECDB` with butter stars `#FFF1A0`, lavender `#EFE8FF`/`#E0D4FF`, butter `#FFF6D8`/`#FFEAB0` with pink hearts `#FFC4D6`. One theme per section. Blush: `rgba(255,135,170,.55)` plus three hatch strokes.

## Typography
- **Lettering** (titles, numbers, sound-effect words): `700 "Berlin Sans FB", "Segoe UI Black", "Arial Black", sans-serif`. White fill, a thick coloured outline at 18% of the size (round joins), an optional plum outer ring (+13%), and a soft plum drop shadow (blur 12%, offset 7%, `rgba(90,54,89,.32)`). Titles 72–92px, key numbers 120–156px, labels 40–52px.
- **Sound-effect words:** short and bouncy ("boing!", "yay!", "hmm?"), 40–50px, tilted ±0.15 rad. Japanese kana work too if your audience reads them: `900 "Yu Gothic UI", "Yu Gothic", Meiryo`, white outline over a plum ring.
- **Minimums at 1280×720:** titles 64, anything the viewer must read 32, key numbers 120. Thin or small type disappears under the thick outline.

## Texture and finishing
Clean digital cel art: no grain, paper or blur. Four passes, all essential:
- **Even outline:** 4.5px plum on every shape (3.5px on small props), round joins, compensated so it stays 4.5px when a shape is scaled.
- **One cel shade:** fill the shape with its shade, then refill it with the base shifted 8–13px up-left inside a clip. The shade remains as a crescent on the bottom-right. Never a gradient on bodies.
- **Shine:** one white ellipse at 95% opacity near the top-left, plus a tiny second dot on large shapes.
- **Soft ground shadow:** a flat plum ellipse at 13% under anything standing.
The only gradient in the style lives inside the eye iris.

## Shape language and layout
- Everything is round: rounded rectangles (radius ≥ a third of the height), pills, rounded stars, hearts, four-point sparkles, puffy clouds. No sharp corners or hairlines.
- **Mascot:** your own simple creature, with huge glossy eyes (dark lid, iris gradient, big pupil, two white catchlights, a top lash), blush marks and a tiny `w` mouth. It reacts: star eyes on success; swirl eyes, a sweat drop and "!?" on a mistake.
- **Connectors:** dotted candy arrows (6px dots every 22px) with a rounded, outlined arrowhead.
- **Speech and thought:** white rounded bubbles with a curved tail; thought clouds with three bobbing dots.
- **Layout:** one large mascot on one side and one big idea on the other. The title starts top-centre, then shrinks into a butter pill in the top-left corner. Keep a 60px margin with the pattern visible around everything.

## Motion grammar
- **On twos:** quantise time to 15 fps (`q15`) for every drawn element, so motion reads hand-animated.
- **Enter:** everything **pops**: a damped spring `1 − e^(−9u)·cos(18u)` that overshoots and settles in about 0.35s, with squash and stretch (±28%). Title letters pop 0.035–0.05s apart. Characters drop in, land with a squash (`e^(−7u)·cos(16u)`, amplitude 0.22–0.26), then bob at 0.85 Hz, ±8px. Items stagger 0.2–0.28s.
- **Transition:** a star or heart **iris wipe** over 0.5s (smoothstep, the star rotating 0.9 rad), with a 34px plum rim, a 24px butter or pink candy band and a white 6px line.
- **Emphasis:** a punch-in of 8% over 0.12s with a two-frame ±7px shake for a surprise; impact lines (8–14 strokes, 0.3s); a rotating 14-point butter burst behind the key number; confetti (circles, stars, hearts and ribbons in the deep accents) for 2.4s; sparkles twinkling at 2.5–4.5 rad/s.
- **Exit:** pop out, scaling to zero over 0.2s, or the next iris covers it.
- **Never moves:** outline weight, light direction, an axis once drawn. The pattern only drifts (12 and 7 px/s). No fades, motion blur or 3D camera.

## Data and diagrams
- **Bars:** fat rounded columns (top radius 18), one pastel each with shade and shine, on a 14px plum axis with a lavender core. They pop up in sequence; the mascot can hop along them.
- **Key number:** lettering at 120–156px in deep pink with a white outline and plum ring, on a rotating butter burst. It counts up in steps and lands with impact lines and confetti. Before → after goes in a white pill: `12 → 48` with a dotted arrow between.
- **Process:** three pill badges around a dotted circle, a butter star running from one to the next; the active badge fills with its colour and gets a sparkle.
- **Labels:** pill tags (`700 32–38px`, flat plum) right next to the thing, never a legend.
- **Keep words low:** one idea per scene, a title of 5 words or fewer, labels of 1–2 words, and a sound-effect word in place of a sentence. The mascot's reaction carries the meaning; the explanation goes into speaker notes.

## Do / don't
- **Do** keep one outline colour, one shade, one light direction; round everything; design your own mascot from simple shapes.
- **Don't** copy any real character, franchise, mascot, shop brand or studio look: no recognisable ears, bows, outfits, names or logos. Evoke the genre only.
- **Don't** use black outlines, gradients on bodies, realistic proportions, sharp corners, or more than one mascot per beat.
- **Clichés to avoid:** random kana as decoration, rainbow everything, a cute face stuck on a serious subject.

## Apply to my topic
"Build **<topic>** as a motion deck in the Anime: Kawaii style (`styles/anime/kawaii.md`). Storyboard first: one idea per scene, with the mascot's reaction (happy, surprised, star-eyed) named for each beat."
