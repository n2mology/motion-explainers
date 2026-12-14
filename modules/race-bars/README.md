# race-bars

A race in lanes: a runner per lane moves along a shared time axis and each period's bar rises as it passes, toward a finish line; optional hatched caps stack on a bar, and value rows past the finish grow on the same scale.

## Options

| Option | Default | Meaning |
|---|---|---|
| `lanes` | two sample lanes | `[{ name, color, values: [...], cap }]`. One bar per value, one lane per entry. `color` defaults to a set of four. |
| `lanes[].cap` | none | `{ value, high, label, at }`: a hatched segment stacked on bar `at` (default the last). With `high`, a fainter hatched band runs from `value` up to `high`, for a range. `label` defaults to `+value` or `+value–high`. |
| `ticks` | `1, 2, 3, ...` | A label per period for the time axis. Labels thin out when periods are narrow; the last is always shown. |
| `valueAt` | the last period | Indices of the bars that show their value above them. |
| `finish` | `'finish'` | The word over the checkered finish line. |
| `legend` | `{ bar: 'measured', cap: 'added' }` | Legend words for plain bars and hatched caps. The legend shows only when some lane has a cap. |
| `rows` | sample rows when `lanes` is not given, else none | `[{ label, value, month, lane }]`: rows past the finish line. `month` (any short text) is shown in brackets after the value. `lane` (index or name) colours the row like that lane. |
| `rowsTitle` | none | A title over the rows. |
| `format` | `1k`, `2.5M` style | `(value) => text` for every number shown. |
| `seconds` | `6` | How long the race takes. |
| `colors` | for a dark stage | `{ ink, muted, line, panel, finish, row }`; give only the ones you change. |
| `font` | `Inter, system-ui, sans-serif` | Font family. |
| `from` | `0` | The scene step the module starts on. |

## Steps

Counted from `from`.

- **0**: the lanes and the finish line fade in, the runners set off, and each bar rises as its runner passes. The chosen values appear on their bars.
- **1** (if any lane has a cap): the hatched legend entry appears and the caps drop onto their bars, one lane at a time, with their labels above them.
- **next** (if there are rows): the rows title appears and the rows grow one after another, each with its value.

`last` is the highest of these steps.

## One scale

Bar heights, cap heights and row lengths all use the same pixels per unit, so a row of 100 is exactly as long as a bar of 100 is tall. The scale is the largest that fits both the tallest lane stack and the longest row, so rows much larger than the lane values make the lane bars small. That is the point of showing them together.

## Usage

```js
DECK.anim('race', (sec) => {
  const m = MODULES['race-bars'](sec.querySelector('.race'), {
    lanes: [
      { name: 'Lane A', values: seriesA, cap: { value: 12 } },
      { name: 'Lane B', values: seriesB, cap: { value: 16, high: 34 } },
    ],
    ticks: periodLabels,
    finish: 'goal',
    rows: [{ label: 'Team 1', value: 220, lane: 'Lane A' }, { label: 'Team 2', value: 48, lane: 'Lane B' }],
  });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## Notes

- **Layout**: lane names sit on the left, the race runs to the finish line at the middle (or near the right edge when there are no rows), and rows fill the right side. Up to four lanes and about eight rows fit comfortably.
- **Print**: the end of the timeline shows every bar, cap and row.
- **Ambient**: the runners pulse gently.
