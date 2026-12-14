# trend-curve

A value over time drawn as a curve that grows date by date, on a log or linear axis, with dated cards next to the points that matter and an optional fitted line with its doubling time.

## Options

| Option | Default | Meaning |
|---|---|---|
| `points` | a sample series | `[{ date, value, label }]`. `date` is `'YYYY'`, `'YYYY-MM'`, `'YYYY-MM-DD'`, a decimal year or a `Date`. `label` is optional. |
| `scale` | `'log'` | `'log'` or `'linear'`. On a log axis, values of 0 or less are left out. |
| `range` | from the data | `[low, high]` for the value axis. A log axis rounds out to whole powers of ten. |
| `xRange` | the data, padded a little | `[firstDate, lastDate]` for the time axis. |
| `yTicks` / `xTicks` | automatic | `[{ value, label }]` / `[{ date, label }]` to set the tick marks yourself. |
| `yLabel` | `'value (log scale)'` | Axis title above the value axis. `''` hides it. |
| `format` | `1k`, `2.5M` style | `(value) => text` for the value tick labels. |
| `fit` | `'exp'` | `'exp'` draws a dashed least-squares exponential through all points; `'none'` leaves it out. |
| `fitStep` | `1` | The step (counted from `from`) on which the fit draws. |
| `doubling` | `true` | Show the doubling (or halving) time of the fit as a readout. |
| `doublingText` | `doubles every N months` | `(months) => text`, to reword or translate the readout. |
| `cards` | every labelled point, on step 0 | `[{ point, step, text }]`. `point` is the point's index in `points` or its `label`. `step` counts from `from`. `text` replaces the label; `\n` breaks a line. |
| `dots` | `'all'` | `'all'` puts a dot on every point; `'cards'` only on points with a card; `'none'` draws none. Use `'cards'` or `'none'` for a dense series (hundreds of points), where the dots merge into a band. |
| `seconds` | `6` | How long the curve takes to draw. |
| `box` | `[170, 110, 1350, 670]` | The plot area on the 1600×900 stage: `[x, y, width, height]`. |
| `colors` | for a dark stage | `{ line, fit, ink, muted, grid, axis, panel }`; give only the ones you change. |
| `font` | `Inter, system-ui, sans-serif` | Font family. |
| `from` | `0` | The scene step the module starts on. |

## Steps

Counted from `from`.

- **0**: the axes fade in and the curve draws from the first date to the last. Each step-0 card rises next to its point as the curve reaches it, holds with a bright border and a ring on the point, then settles.
- **`fitStep`** (if `fit` is `'exp'`): the dashed fit draws across, then the doubling-time readout appears.
- **Any later step named in `cards`**: those cards rise one after another, in date order.

`last` is the highest of these steps.

Cards are placed once, all together, so they never cover each other, the axes, the axis title, the readout or another point, and they stay off the curve where there is room. A card that has to sit further away gets a dashed leader to its point. Card dates are 22px; card text is 26px.

## Usage

```js
DECK.anim('growth', (sec) => {
  const m = MODULES['trend-curve'](sec.querySelector('.trend'), {
    points: data,                     /* [{ date: 'YYYY-MM', value, label }] */
    yLabel: 'runs per day (log scale)',
    cards: [{ point: 0 }, { point: 'latest', step: 0 }, { point: 'second site', step: 2 }],
  });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

## Notes

- **Print**: the finished picture is the end of the timeline, so print shows the whole curve, the fit and every card.
- **Ambient**: the dot at the head of the curve pulses gently.
- Card sizes are measured from the text. If the module is created while its scene is hidden, it measures again the first time it draws with the text laid out, and once more when the fonts finish loading.
