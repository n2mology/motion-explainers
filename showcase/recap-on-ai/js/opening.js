/* 1 · opening: research questions keep arriving in the chat bar; each one sent strikes the network like lightning.
 * The click fires everything at once, the field bursts outward, and the points gather into a rotating 3D brain (the brain module).
 * Slide 2 opens with the same brain already formed: window.RECAP_BRAIN holds the options both slides share. */
(function () {
  'use strict';
  const { auto, at } = DECK;
  /* one brain, two slides: same options, wall-clock turn, so the hand-off to slide 2 has no jump */
  window.RECAP_BRAIN = { center: [320, 330], size: 560, period: 25, light: false, continuous: true, color: '#e2bd84', link: '#a88a62', glow: '#F8B737', signals: 2 };
  const QUERIES = [
    'why does my E. coli growth curve plateau after six hours?', 'primers for 16S rRNA amplicon sequencing of soil', 'convert these Ct values to fold change',
    'how many replicates for a mouse microbiome study?', 'explain this RNA-seq PCA plot', 'R code for a mixed-effects model of leaf area',
    'off-target prediction tools for my guide RNAs', 'summarise recent work on nitrogen fixation in cereals', 'a plasmid with an arabinose-inducible promoter',
    'is this western blot band the right size?', 'fit a Michaelis-Menten curve to these rates', 'which statistical test for nested field plots?',
  ];
  DECK.anim('opening', (sec) => {
    const m = MODULES['node-field'](sec.querySelector('.nodes'), Object.assign({ density: 0.9, seed: 7 }, window.RECAP_FIELD)), txt = sec.querySelector('.cb-txt'), bar = sec.querySelector('.chatbar'), title = sec.querySelector('.optitle');
    const b = auto(sec), tl = b.tl, w1 = at(tl, 1);
    const brain = MODULES.brain(sec.querySelector('.brainbox'), Object.assign({ from: 1, assemble: 3, settle: 0.6 }, window.RECAP_BRAIN));
    brain.play(tl, (k) => (k === 1 ? { t: w1.t + 1.2, d: 3.6 } : at(tl, k))); /* the brain gathers after the burst */
    m.play(tl, (k) => at(tl, k)); /* the field fades in on step 0 */
    // the click: every node fires, the field bursts, the brain gathers at the top left
    tl.to(m.fx, { light: 1, duration: 0.25, ease: 'power2.out', onUpdate: m.draw }, w1.t + 0.05).to(m.fx, { light: 0, duration: 1.2, onUpdate: m.draw }, w1.t + 0.5);
    tl.fromTo(m.fx, { burst: 0 }, { burst: 1, duration: 1.8, ease: 'power2.in', immediateRender: false, onUpdate: m.draw }, w1.t + 0.3);
    tl.to([title, bar], { opacity: 0, duration: 0.6 }, w1.t + 0.3);
    // ambient: the chat bar types a question, sends it, and the network lights where it lands
    const C = { qi: 0, t: 0, phase: 0 };
    const tick = (dt) => {
      C.t += dt; const qs = QUERIES[C.qi % QUERIES.length];
      if (C.phase === 0) { const n = Math.min(qs.length, Math.floor(C.t * 32)); txt.dataset.q = qs.slice(0, n); txt.style.transform = ''; txt.style.opacity = 1; if (n >= qs.length && C.t > qs.length / 32 + 0.5) { C.phase = 1; C.t = 0; } }
      else if (C.phase === 1) { const k = Math.min(1, C.t / 0.35); txt.style.transform = `translateY(${-60 * k}px)`; txt.style.opacity = 1 - k; if (k >= 1) { for (let s = 0; s < 2; s++) m.strike((Math.random() * m.count) | 0, 8); C.phase = 2; C.t = 0; txt.dataset.q = ''; } }
      else if (C.t > 0.7) { C.phase = 0; C.t = 0; C.qi++; }
      if (Math.random() < 0.02) m.strike((Math.random() * m.count) | 0, 3);
    };
    const T = { v: 0 }; let lastT = 0;
    b.ambient = gsap.timeline({ paused: true, onStart: () => { C.t = 0; C.phase = 0; lastT = 0; } }).add(m.ambient.paused(false), 0).add(brain.ambient.paused(false), 0)
      .to(T, { v: 1, duration: 1, repeat: -1, ease: 'none', onUpdate: function () { const now = this.totalTime(); const dt = Math.max(0, Math.min(0.05, now - lastT)); lastT = now; tick(dt); } }, 0);
    return b;
  });

})();
