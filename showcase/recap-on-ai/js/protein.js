/* 10 · 2020: a protein's shape, predicted from its sequence. The protein module draws AlphaFold DB's own model for human
 * haemoglobin alpha (data/af-p69905.pdb.js, CC BY 4.0), coloured by the model's per-residue confidence on AlphaFold's scale.
 * The module has two steps (the stretched chain appears, then it folds); this slide has no click, so both play inside the
 * arrival: the scene passes its own at() that places them while the sequence types. */
(function () {
  'use strict';
  DECK.anim('protein', (sec) => {
    const m = MODULES.protein(sec.querySelector('.protbox'), {
      pdb: window.AF_P69905,
      color: 'confidence',
      palette: ['#0053D6', '#65CBF3', '#FFDB13', '#FF7D45'], /* AlphaFold's own four bands, highest first */
      size: 0.92,
      spin: 0.3,
    });
    const b = DECK.auto(sec);
    window.RECAP.railTweens(sec, b.tl);
    const inArrival = [{ t: 0.9, d: 0.7 }, { t: 1.6, d: 3.2 }]; /* module step 0, step 1: both within the slide's step 0 */
    m.play(b.tl, (k) => inArrival[k]);
    if (m.ambient) b.ambient = m.ambient;
    return b;
  });
})();
