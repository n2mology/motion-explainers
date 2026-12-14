# Modules

Ready-made moving pictures a scene drops in. Open `modules/index.html` (or any `modules/<name>/demo.html`) from disk to see them play; `organic` is the exception, with no demo.html and no place in the gallery: its demo is `showcase/garden/`; each folder's README lists its inputs. How to use one, and the rules a module keeps, are in `README.md`. To add one, make a folder and add one line here.

| Module | What it shows | Main inputs |
|---|---|---|
| [brain](brain/) | a point cloud that flies in and assembles into a turning 3D brain, then lights its links | point set (default brain), colours, assemble/settle timings |
| [year-rail](year-rail/) | a time rail whose marker travels pin to pin as the year counts | range, pins [{year, label}], orientation, at, colours |
| [node-field](node-field/) | a background of points and faint links that drift in a loop | density, linkDistance, speed, drift, colours, seed |
| [trend-curve](trend-curve/) | a curve that grows date by date on a log or linear axis, with dated cards and an optional fit with its doubling time | points [{date, value, label}], scale, fit, cards [{point, step}] |
| [race-bars](race-bars/) | runners in lanes raise one bar per period on the way to a finish line, then hatched caps and value rows past the line, all on one scale | lanes [{name, color, values, cap}], finish, rows [{label, value, month}] |
| [protein](protein/) | a protein cartoon that folds from a stretched chain and turns when dragged | PDB text, colour by structure/chain/confidence |
| [glossary](glossary/) | linked terms on a spinning globe; click one for its definition and a looping diagram | terms (name, group, links, definition, diagram), groups |
| [organic](organic/) | living things built in code (a coneflower, a bumble bee, a garden) in a breeze; a click settles one and eases into a close-up at photographic grade | subjects [{type, id, at, on}], stops [{subject, view}], backdrop, wind, pace, light, quality |
| [timelapse](timelapse/) | a landscape that changes season while curves scroll through the years, events settle as stones and roots grow into flowering trees | years, seasons, curves, events, roots, steps |
