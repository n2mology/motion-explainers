# Retro: 1-bit Desktop

## The look
Strictly 1-bit black and white at a coarse, pixel-doubled grain: an early desktop paint program and its window system. Greys exist only as dither and 8×8 fill patterns. Ideas are explained with the desktop itself: windows, alert boxes, icons, buttons, sliders and marching-ants selections.

**Use it for** playful or nostalgic talks, how a tool or process works step by step, software and UX, computing history, and audiences who enjoy a wink. **Avoid it for** sombre topics, photographic subjects that need tonal subtlety, data with more than about four series, anything colour-coded (heatmaps, maps), and formal clinical or financial settings.

## Palette
- `#000000` ink and `#FFFFFF` paper. Nothing else, ever.
- Mid-tones are patterns, not colours: 50% checker, 25% dots, 75% dots, diagonals, bricks, weave. Use about six; give each data series its own pattern.
- Photos and gradients are converted with **Atkinson dithering**. It diffuses only 6/8 of the error, which gives the period look: blown-out highlights and crunchy shadows.

## Typography
- All type is drawn as **bitmap**: render it to a small canvas, keep pixels with alpha > 120 and discard the rest. Any font then becomes crisp 1-bit, with no anti-aliasing.
- UI and labels: `700 14px "Segoe UI", Tahoma, Arial` (at the 640×360 logical size; the period UI used 12–13, but 14 stays readable on a projector). Hero numbers: `800 32–44px "Segoe UI"`.
- Serif display titles: `700 34px Georgia, "Book Antiqua", serif`.
- Minimum sizes at 640×360 logical: headline 22, every label the viewer must read 14, key numbers 32. No body text below 13.

## Texture and finishing
- The surface is a **640×360 bit buffer**, pixel-doubled with nearest-neighbour scaling (`imageSmoothingEnabled = false`, `image-rendering: pixelated`). This buffer *is* the texture; do not add grain, glow, scanlines or CRT curvature. The real screen was crisp.
- Desktop background: a light dot or diagonal fill pattern (avoid the classic 50% grey checker). Screen corners are rounded by 5 px.
- Lines are 1 px, or 2 px for arrows. Arrowheads are two 9 px strokes at about 30°.

## Shape language and layout
- **Window:** a 2 px frame with a hard 3 px offset shadow on the right and bottom. The title bar is a solid black band with the title in white at the left and a small close box (with an x) at the right. **Alert:** one heavy 3 px frame with a hard 5 px offset shadow and a 32 px icon at the left. **Button:** rounded at 7 px; the default button is filled black with white text; a press is an XOR invert of the inside.
- **Make the chrome your own:** the look is "early 1-bit desktop", not any real system. Don't recreate a specific OS or program: no pinstriped title bars with a left close box, no double-framed alerts or ringed default buttons, no real command or file names ("Get Info", a corner trash can, a real program's file extension).
- **Menu bar:** 19 px white strip with a 1 px rule along its bottom edge; your own small glyph at the left (never a real company logo); 4–5 menu words that name the talk's sections.
- **Icons:** 32×32, label centred underneath in a white box, inverted when selected. **Sliders:** settings-panel style, a striped knob on a 2 px track with tick marks.
- **Pointer:** the classic 10×16 black arrow with a white outline. It moves on eased paths and clicks things to cause the next change.
- **Layout:** one main window fills most of the screen (about 616×322 at 12,26). Dialogs sit centred over it. Keep a 12 px desktop margin visible so the desktop pattern frames the scene.

## Motion grammar
- **Nothing tweens smoothly except the mouse.** Pixels change in discrete steps; easing applies only to the cursor's path and to scroll position.
- **Enter:** windows open with **zoom-rects**: 8 stepped outlines from the source (icon or button) to the target, with a trail of 4, over 0.3 s. Alerts snap on in one frame. Text types at 30–40 characters per second with an I-beam. Images **scan in** row by row under a 2 px inverted band (about 1.4 s). Tools lay marks down the way a user would: pencil traces, the line tool adds one stroke per click (about 0.09 s each), the bucket floods a pattern in one frame.
- **Transition:** zoom-rects from the element you clicked into the next window. That is the scene change.
- **Emphasis:** marching ants around the key thing (4 on / 4 off, crawling at 8 steps a second); an oval-tool ring popping out in 2–3 sizes; an inverted menu-bar flash (0.15 s) as the "system beep" for a wrong answer.
- **Exit:** the window closes (zoom-rects back to its icon), or the next window simply covers it.
- **Timing:** something changes every 1–2 s. Hold the takeaway alert for at least 1 s.
- **Never moves:** the menu bar, the desktop, window frames once open. Never use fades, opacity, blur, rotation, smooth scaling or anti-aliasing.

## Data and diagrams
- **Bars and areas:** filled with *patterns*, outlined in 1 px black. Use a pattern legend (small swatches), or label directly when there are only 2–3 series. **Lines:** 2 px. Axes 1 px with 5 px ticks; labels in UI type.
- **Key number:** large bitmap numerals inside a white box with marching ants. A small line underneath gives the before → after (`12 → 48`). Counters tick up in steps, never smoothly.
- **Process diagrams:** buttons in a row joined by 2 px arrows (`Step → Step → Step`), the active one inverted. A dashed 2 px arrow carries feedback or error back.
- **Collections:** a file-browser grid of 32 px icons, with an item count in the info bar ("2,048 items").
- **Keep words low:** one window = one idea. An alert holds one question or one sentence. Icon labels are 1–3 words. Put the explanation in speaker notes, never in a scrolling text window.

## Do / don't
- **Do** snap everything to the pixel grid, explain with real desktop objects, use patterns as your only "colours", and let the cursor guide the eye.
- **Don't** add colour or any grey fill, gradients that aren't dithered, soft shadows, CRT scanlines, or a curved screen.
- **Don't** use the clichés: a real fruit logo, a "happy computer" face, bomb icons as a joke, or "Welcome to..." boot screens.
- **Don't** put more than about 12 words in a dialog, or text below the minimum sizes.

## Apply to my topic
"Build **<topic>** as a motion deck in the Retro: 1-bit Desktop style (`styles/retro/one-bit-desktop.md`). Storyboard first: one window per idea, with the desktop objects named for each beat."
