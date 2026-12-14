# protein

A protein structure from PDB text, drawn as a cartoon that turns slowly, can be dragged, and can fold from a stretched-out chain.

Helices are wide flat ribbons and everything else is a thin tube. The helices come from the file's `HELIX` records; when it has none, they are worked out from the shape of the backbone. It uses three.js, so load `three.js` before the module.

## Options

| Option | Default | Meaning |
|---|---|---|
| `pdb` | none | PDB text. The module reads the C-alpha atoms (first model only) and any `HELIX` records. With no `pdb` it draws a three-helix bundle, which is a schematic, not a real structure. |
| `color` | `'structure'` | `'structure'` (helices one colour, the rest another), `'chain'` (a colour per chain), `'confidence'` (the B-factor column read as a predicted model's 0 to 100 confidence score, in four bands: above 90, above 70, above 50, the rest) or `'rainbow'` (first residue to last). |
| `palette` | depends on `color` | The colours, as CSS colour strings: two for `structure` (helix, rest), any number for `chain`, four for `confidence` (highest band first), two for `rainbow` (first, last). |
| `fold` | `true` | Fold from a stretched-out chain on a build step. With `false` the structure arrives folded. |
| `size` | `0.9` | How much of the box the folded structure fills (0 to 1). |
| `spin` | `0.25` | Idle turning speed, in radians per second. `0` stops it. |
| `from` | `0` | The scene step the module's first step uses. |

The module fills `el`, so give `el` a size and position (for example `position: absolute` with a width and height).

## Steps

| Step | What happens |
|---|---|
| `from` | The picture fades in: the stretched-out chain, or the folded structure when `fold` is `false`. |
| `from + 1` | Only with `fold`: the chain folds into the structure, the start of the chain a little ahead of its end, and the helices widen into ribbons as they form. |

## Usage

```html
<script src="vendor/three/three.js"></script>
<script src="modules/protein/module.js"></script>
<script src="data/my-protein.pdb.js"></script> <!-- sets window.MY_PROTEIN = "...PDB text..." -->
<script src="js/scenes.js"></script>
```

```js
DECK.anim('fold', (sec) => {
  const m = MODULES.protein(sec.querySelector('.protein'), { pdb: window.MY_PROTEIN, color: 'chain', from: 1 });
  if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
  const b = DECK.auto(sec, m.last);
  m.play(b.tl, (k) => DECK.at(b.tl, k));
  if (m.ambient) b.ambient = m.ambient;
  return b;
});
```

A page opened from disk can't `fetch` a local file, so keep the PDB text in a small script that sets a global, as `data/1mbn.pdb.js` does. A file trimmed to its `HELIX` and C-alpha `ATOM` lines is enough.

## Dragging and print

Drag the structure to turn it; a quick throw keeps it turning, slows down, and then the idle spin carries on. A drag never counts as a click. In print the module shows one finished still (folded, at a fixed angle) as an image.

## Demo data

The demo shows sperm whale myoglobin, PDB entry 1MBN, from the RCSB Protein Data Bank: https://files.rcsb.org/download/1MBN.pdb (CC0, RCSB PDB). `data/1mbn.pdb` keeps its header, `HELIX` records and C-alpha atoms; `data/1mbn.pdb.js` holds the same text for the demo. It is coloured by structure, because an experimental B-factor is not a confidence score.
