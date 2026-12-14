# glossary

Linked terms on a slowly turning globe. Click a term: it turns to the front, the terms it links to gather in a ring around it, and a panel opens with its definition and a small looping diagram.

## Options

| Option | Default | Meaning |
|---|---|---|
| `terms` | 14 sample terms | `[{ name, group, links: [names], definition, diagram: { template, labels } }]`. Links work both ways; a link to a missing name is skipped. `diagram` is optional. |
| `groups` | 4 sample groups | `{ key: { label, color } }`. A term's `group` picks its colour; the legend lists the groups in use. |
| `from` | `0` | The scene step at which the globe assembles. |
| `radius` | `300` | Globe radius in stage px. |
| `center` | `[800, 430]` | Globe centre while no term is open. |
| `spin` | `0.12` | Idle spin in radians per second (`0` = still). |
| `tilt` | `-0.25` | Idle tilt in radians. |
| `fontSize` | `30` | Label size in px. A shown label is drawn at 0.88 of it or more, so keep it 26 or more. |
| `panelX` | `1010` | Left edge of the 560 × 760 panel. Open terms stay left of it. |
| `legend` | `true` | `false` hides the legend of groups along the bottom. |
| `font` | `Inter, system-ui, sans-serif` | Font family. |
| `colors` | dark theme | `{ ink, dark, edge, mute, box, panel, good, bad }`: text, text on colour, links, quiet lines, diagram boxes, panel, pass and fail. |

## Steps

| Step | What happens |
|---|---|
| `from` | The globe assembles from the centre as it spins up; then the links and the legend fade in. |

The selection belongs to the presenter, so it isn't a build step. Nothing can be clicked until the globe has assembled.

## Using it

The scene needs `data-noclick`, so that clicking a term doesn't advance the deck (the arrow keys still do). Call `reset()` from `DECK.onEnter`, so the scene always starts with no term open:

```html
<section data-anim="words" data-noclick>
  <div class="glossary"></div>
</section>
```

```js
DECK.anim('words', (sec) => {
  const m = MODULES.glossary(sec.querySelector('.glossary'), { terms: [/* ... */], groups: { /* ... */ } });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  b.ambient = m.ambient;
  DECK.onEnter(sec, () => m.reset());
  return b;
});
```

The returned object also has `select(nameOrIndex)` and `close()`, if a scene wants to open a term itself.

## Hands

- **Click a term** (or a dot, or a linked term in the panel) to open it. **Esc** or a click on empty space closes it.
- **Drag** to spin the globe while no term is open. A throw keeps it turning, then it slows back to its idle spin. A drag never counts as a click.
- The panel lists every linked term. A well-linked term's list grows up from the foot of the panel, and the diagram moves up to make room.
- Labels are placed nearest first. A label that would cover a nearer one, or sits on the far side, shrinks to a dot.

## Diagrams

A term's `diagram` is `{ template, labels }`. An unknown template or no `diagram` shows the definition alone. Each template draws into a 520 × 320 box in the term's group colour. Missing labels fall back to the defaults shown here. Labels are short: about 12 characters in a pill, 30 in a caption.

| Template | What it shows | `labels` |
|---|---|---|
| `pipeline` | Stages in a row; a dot runs through and lights each one. | 2–5 stages (`input`, `model`, `output`) |
| `sequence` | Pieces appear one by one; the last one is new. | the pieces, up to 10 |
| `stack` | Layers land on one another; the top one is lit. | bottom to top, up to 5 |
| `loop` | Stages round a loop; a dot goes round lighting them. | 3–6 stages |
| `hub` | A centre with spokes that light in turn. | centre, then 2–6 around it |
| `tree` | One job splits into parts that light up; a result comes back. | the job, then 2–5 parts (optional; 4 unlabelled parts if none) |
| `dials` | A grid of dials that turn, then hold. | caption |
| `window` | A strip of pages slides past a fixed window. | caption |
| `spread` | Bars of a choice switch between sharp and flat. | state A, state B, then 2–5 choices |
| `attention` | The last word looks back at the earlier ones; arc width is weight. | 3–6 words |
| `clusters` | Points group by meaning; an optional query finds its nearest group. | 3 group names, then the query (optional) |
| `lookup` | Pieces are picked from a pile and carried into a box. | the pile, the box |
| `merge` | Several inputs feed one box, which gives one output. | 1–4 inputs, the box, the output |
| `shrink` | A big box becomes a small one. | before, after |
| `addon` | A large fixed part, and a small part beside it that changes. | fixed part, small part |
| `transfer` | A file travels from a shared place to your machine. | from, to |
| `roundtrip` | A request goes across and a result comes back. | left, right |
| `terminal` | Lines type into a terminal. A line starting `! ` is a failure and gets a drawn cross, `+ ` a success and gets a drawn tick, so colour is never the only sign. | up to 5 lines |
| `checklist` | Checks are marked pass or fail. An item starting with `!` fails. | up to 5 items |
| `gate` | A barrier lets one request through and stops another. | barrier, the one that passes, the one stopped |
| `stream` | A wait, then the answer streams in piece by piece. | the wait, the stream |
| `steps` | Steps appear while it works, then the answer. | 1–4 steps, then the answer |
| `detail` | A short request gets a short answer; a detailed request gets a fuller one. | short request, detailed request (about 24 characters each) |
| `citation` | A claim points to a source, and the source turns out not to exist. | the claim, the source it gives, the verdict |

To add one, set `MODULES.glossary.templates.name = (g, labels, clock) => update`. It draws once into the SVG group `g`, then returns `update()`, which redraws the whole picture from `clock.t` (seconds since the term opened) alone, so it always replays cleanly. Its colours come from CSS variables such as `--glossary-accent`.

## Print

In print the globe shows assembled with no term open and no spin. The diagrams run from the ambient loop, so they move only while the scene is on screen.
