/* Deck host: runs the engine core (engine/core.js) as a Reveal.js slide deck on a 1600x900 stage.
 * Each build step is a Reveal fragment (inserted automatically and invisible), so fragment f maps to label s(f+1).
 * Speaker notes, the PDF export and the slide number come from Reveal. Load it after core.js and call DECK.init().
 */
(function () {
  'use strict';
  const DECK = window.DECK;
  const SCENES = '.reveal .slides > section';

  DECK.useHost({
    sceneSelector: SCENES,
    current: () => (window.Reveal && Reveal.isReady() ? Reveal.getCurrentSlide() : null),
    next: () => Reveal.next(),
    scale: () => Reveal.getScale(),
  });

  // The build step Reveal is showing on the current slide: 0 = arrival, k = after the k-th click.
  const stepNow = () => {
    const f = Reveal.getIndices().f;
    return f === undefined || f < 0 ? 0 : f + 1;
  };

  // For the tools (check, shot, share, fonts): where the deck is, and a jump to scene h (from 1), step k.
  // Every host provides the same three, so the tools never name a format.
  DECK.tools = {
    where: () => ({ scene: Reveal.getIndices().h + 1, step: stepNow() }),
    goto: (h, k) => Reveal.slide(h - 1, 0, k - 1),
    total: () => Reveal.getTotalSlides(),
    scale: () => Reveal.getScale(), // screen px per stage px
    reserved: () => [...document.querySelectorAll('.reveal .slide-number')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect()),
    input: 'keys', // one build per ArrowRight press
    notesWindow: true, // S opens Reveal's speaker view (share tests it)
  };

  DECK.init = function () {
    DECK.core.prepare().forEach((b, sec) => {
      for (let i = 0; i < b.steps; i++) {
        const m = document.createElement('span');
        m.className = 'fragment step-marker';
        m.setAttribute('aria-hidden', 'true');
        sec.appendChild(m);
      }
    });
    Reveal.initialize({
      width: 1600, height: 900, margin: 0, minScale: 0.2, maxScale: 3,
      hash: true, history: false, center: false, controls: false,
      progress: true, slideNumber: 'c/t', transition: 'fade', transitionSpeed: 'fast',
      backgroundTransition: 'none', pdfSeparateFragments: false, pdfMaxPagesPerSlide: 1,
      keyboard: { 36: () => Reveal.slide(0, 0, -1) }, // Home restarts at slide 1 with no builds shown, so the opening replays
      plugins: [RevealNotes],
    }).then(() => {
      if (DECK.PRINT) {
        DECK.core.printAll();
        window.__DECK_READY = true;
        return;
      }
      DECK.core.snapshotAll();
      let lastH = Reveal.getIndices().h, cur = Reveal.getCurrentSlide();
      DECK.core.enter(cur, stepNow(), false);
      Reveal.on('slidechanged', () => {
        const h = Reveal.getIndices().h;
        DECK.core.leave(cur);
        cur = Reveal.getCurrentSlide();
        DECK.core.enter(cur, stepNow(), h === lastH - 1); // back = from the next slide (Home or a jump from further on replays)
        lastH = h;
      });
      const onFrag = () => DECK.core.step(Reveal.getCurrentSlide(), stepNow());
      Reveal.on('fragmentshown', onFrag);
      Reveal.on('fragmenthidden', onFrag);
      // A mouse click advances like a clicker: not in overview, not on links or controls, not on data-noclick slides.
      document.querySelector('.reveal').addEventListener('click', (e) => {
        if (e.button !== 0 || Reveal.isOverview() || e.target.closest('a,button,input,textarea')) return;
        if (Reveal.getCurrentSlide().hasAttribute('data-noclick')) return;
        Reveal.next();
      });
      window.__DECK_READY = true;
    });
  };
})();
