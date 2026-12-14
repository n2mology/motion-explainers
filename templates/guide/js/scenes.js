/* Custom scenes for this guide. A scene is registered with DECK.anim(name, fn) and used by a section with
 * data-anim="name". fn(section) returns { tl, steps }: a paused GSAP timeline with labels s0..sN (DECK.auto makes it,
 * with the section's own data-* builds), so the guide can scrub it stop by stop. engine/README.md lists the API.
 */
(function () {
  'use strict';

  // Rings: one ring spreads from the centre at each stop after the arrival.
  DECK.anim('rings', (sec) => {
    const rings = [...sec.querySelectorAll('.ring')];
    const { tl, steps } = DECK.auto(sec, rings.length);
    rings.forEach((ring, i) => {
      const { t, d } = DECK.at(tl, i + 1);
      tl.fromTo(ring, { scale: 0.25, autoAlpha: 0, transformOrigin: '50% 50%' },
        { scale: 1, autoAlpha: 1, duration: d, ease: 'power2.out' }, t);
    });
    return { tl, steps };
  });
})();
