# Templates

One folder per format. `npm run new <name> -- --format <folder>` copies one into a new project. To add a format, add a folder with a working `index.html` and one line here; the engine core doesn't change.

| Folder | Format | Host |
|---|---|---|
| `deck/` | Slide deck: a 1600×900 stage, one build per click, speaker notes, PDF. It is also the demo ("Using AI for Science"). | `engine/deck.js` (Reveal.js) |
| `canvas/` | Canvas: one large stage that a camera moves over. Each frame builds as a slide does; after its last build the camera flies to the next frame. Drag and the wheel look around, Esc shows the whole map, and a click there enters any frame. Prints one page per frame. | `engine/canvas.js` |
| `guide/` | Scrolling guide: one page read alone, often on a phone. A figure stays in view while text scrolls past it, and each stop of text plays one build, scrubbed by the scroll (arrow keys jump stop to stop). Responsive; prints one page per section with every build finished. | `engine/guide.js` (GSAP ScrollTrigger) |
