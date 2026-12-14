# year-rail

A time rail with year ticks and a marker that travels to one pin per build step, counting the year as it goes.

## Options

| Option | Default | Meaning |
|---|---|---|
| `range` | `[1900, 2000]` | First and last year on the rail. |
| `pins` | three sample pins | `[{ year, label? }]`. One build step per pin. They are sorted by year, so stepping forward never runs the year backwards. |
| `startYear` | `range[0]` | Where the marker starts before it travels to the first pin. Set it to the first pin's year for no travel. Never later than the first pin. |
| `orientation` | `'horizontal'` | `'horizontal'` (years run left to right) or `'vertical'` (years run top to bottom). |
| `at` | `450` horizontal, `260` vertical | Where the rail sits across its length: its y for a horizontal rail, its x for a vertical one (stage px). |
| `span` | `[160, 1440]` horizontal, `[120, 780]` vertical | Where `range[0]` and `range[1]` sit along the rail (stage px). |
| `ticks` | automatic | Years that get a tick and a label. By default a round step (1, 2, 5, 10, 20, 25, 50 ...) that leaves room between labels. |
| `format` | `Math.round(y)` as text | `(year) => string` for the ticks and the counting year. |
| `rail`, `accent`, `ink`, `muted`, `bg` | `#4a5568`, `#ffd36b`, `#e9eef7`, `#9aa7bd`, `#0f1522` | Rail, marker and travelled part, current label, tick labels and past labels, marker fill. |
| `font` | `Inter, system-ui, sans-serif` | Font family. |
| `yearSize`, `labelSize`, `tickSize` | `40`, `28`, `26` | Text sizes in stage px (never below 26). |
| `from` | `0` | The scene step the rail arrives on. |
| `anchors` | none | `[[year, px], ...]`: bends the rail, linear between anchors, so a crowded era gets more room. Replaces `span`; give `ticks` with it. |
| `drawIn` | `true` | With `false` the rail is already there when the scene starts and only the marker moves. Use it when the rail runs across several slides, each starting at the year the last one ended (`startYear`). |
| `travel` | the whole step | Seconds the marker takes to reach a pin. |

`year(y)` (on what the module returns) puts the marker at year `y` and holds it there. Call it from a scene's own clock tween, in its `onUpdate`, when the year follows something else on the slide.

## Steps

- `from`: the rail draws in with its ticks, then the marker travels from `startYear` to the first pin. The pin's label appears.
- `from + 1` ... `from + pins.length - 1`: the marker travels to the next pin while the year counts. The label of the new pin shows in full; earlier labels stay, dimmed.
- Ambient: a ring pulses out of the marker (radius and stroke opacity only).

## Usage

```js
DECK.anim('timeline', (sec) => {
  const m = MODULES['year-rail'](sec.querySelector('.rail'), {
    range: [1800, 2000],
    pins: [{ year: 1820, label: 'first idea' }, { year: 1905, label: 'second idea' }],
    at: 780,
  });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## Notes

- The rail is an `<svg>` covering the 1600x900 stage with `pointer-events: none`, so it never blocks content below it.
- Labels of a horizontal rail sit above it and are kept on the stage. Pins closer than a label's width will crowd; space them, or shorten the labels.
- The scale is linear in years.
- Print shows the last step finished, without the pulse.
