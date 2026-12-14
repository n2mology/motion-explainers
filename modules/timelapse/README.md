# timelapse

One fixed landscape that changes season as the years pass, with curves scrolling through time, a year readout, event cards that settle as stones on their line, and roots that grow into flowering trees in spring.

The present is at the right edge. As the year advances the curves, stones, roots and trees move left with it, while the sky, sun, hills, snow and the two trees on the left hill stay put and only change season. Seasons cross-fade over the `fade` years after each boundary, so a step that ends on a boundary rests on a clear season.

## Options

| Option | Default | Meaning |
|---|---|---|
| `years` | `[2000, 2030]` | First and last year. When you give `years`, the sample data below is not used. |
| `seasons` | four sample seasons | `[{ from, to, kind, label? }]`. `kind` is `'summer'`, `'winter'`, `'thaw'` or `'spring'`. `label` is shown under the year. |
| `curves` | two sample curves | `[{ points: [[year, value], ...], colour, label }]`. One or two read best. Labels go in the legend at the top left. |
| `range` | from the points | `[low, high]` values for the bottom and top of the curve band. |
| `events` | six sample events | `[{ year, label, curve? }]`. `curve` is the index of the curve the stone sits on (default 0); with no curves it sits on the ground. |
| `roots` | two sample roots | `[{ year, label }]`, or `false` for none. Roots grow under the ground once their year has passed. |
| `trees` | `true` | In spring each root grows into a tree that flowers. `false` keeps only the roots. |
| `steps` | one per season end | `[{ to, seconds? }]`: each build step plays the years up to `to`. `[]` plays the whole range in the arrival step by itself. |
| `yearsPerSecond` | `0.6` | Speed for a step with no `seconds` (each step takes at least 3 s). |
| `seconds` | from the speed | Length of the self-playing arrival when `steps` is `[]`. |
| `span` | 45% of the range | Years visible across the stage. |
| `hold` | `4` | Seconds a card holds before it settles. A card never settles across a step's end: it stays readable at the rest and settles just after the next click. |
| `fade` | `1.2` | Years each season change takes. |
| `format` | whole year | `(year) => text` for the readout and the cards. |
| `accent` | `'#f8b737'` | Colour of root labels and of a curve with no `colour`. |
| `font` | `Inter, system-ui, sans-serif` | Font for all text. |
| `from` | `0` | The scene step where the module starts. |
| `readout` | `true` | Show the year readout. With `false` (say, when a time rail already shows the year) the season name and legend move up into its place. |
| `top` | `0` | Move the season name, legend and readout down by this many px, to clear a header of your own. |
| `sun` | `[1240, 110]` | Where the sun sits, in stage px. |
| `onYear` | none | `(year) => {}`, called with the current year every time the picture is drawn: use it to drive something else from the same clock. |

Text sizes: year readout 84px, season label 32px, legend 28px, cards 28px, root labels 28px.

## Steps

- Step `from` (arrival): the landscape fades in at the first year. With `steps: []`, the whole range plays here instead.
- Each later step plays the years up to its `to`. The readout counts up smoothly and never goes back while stepping forward. Each step starts and ends gently, so a rest holds still.
- During a step, when an event's year arrives its card rises at the right edge, holds about `hold` seconds while riding with the scene, then shrinks into a small stone on its curve. Cards that would overlap take another of three lanes; a card that reaches the legend area settles early.

## Usage

```js
DECK.anim('history', (sec) => {
  const m = MODULES.timelapse(sec.querySelector('.timelapse'), {
    years: [1990, 2020],
    seasons: [
      { from: 1990, to: 2000, kind: 'summer', label: 'Summer' },
      { from: 2000, to: 2010, kind: 'winter', label: 'Winter' },
      { from: 2010, to: 2014, kind: 'thaw', label: 'Thaw' },
      { from: 2014, to: 2020, kind: 'spring', label: 'Spring' },
    ],
    curves: [{ label: 'Interest', colour: '#f8b737', points: [[1990, 20], [1998, 80], [2004, 25], [2020, 90]] }],
    events: [{ year: 1995, label: 'First result' }, { year: 2003, label: 'Funding cut' }],
    roots: [{ year: 2011, label: 'Tools' }],
    steps: [{ to: 2000 }, { to: 2010 }, { to: 2014 }, { to: 2020 }],
  });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  b.ambient = m.ambient;
  return b;
});
```

The element it draws into should be the full 1600×900 stage: the module draws its own sky and ground.

## Notes

- Everything is drawn from the scene's timeline, so opening at a step, going back with ← and replaying all show the same picture.
- The ambient loop moves the falling snow (shown only in winter) and lets the curve heads breathe. In print there is no loop; the snow stands still.
- Nothing here can be dragged.
- The demo's numbers and labels are invented sample data.
