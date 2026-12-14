/* Custom scenes for "How a plant knows when to flower". A scene is registered with DECK.anim(name, fn) and used by
 * a section with data-anim="name". fn(section) returns { tl, steps }: a paused GSAP timeline with labels s0..sN
 * (DECK.auto makes it, with the section's own data-* builds), so the guide can scrub it stop by stop.
 * Every figure here is a schematic: shapes and timings show the idea, not measured data.
 */
(function () {
  'use strict';

  // Moves g.parcel along a path as p goes 0 -> 1 (path and parcel share one coordinate system).
  function along(parcel, path) {
    const len = DECK.strokeLength(path);
    return (p) => {
      const pt = DECK.pointAt(path, len * p);
      parcel.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    };
  }

  // Section 2: at stop 2 the phloem draws, then the unknown signal ("?") travels from the leaf to the tip.
  DECK.anim('florigen', (sec) => {
    const { tl, steps } = DECK.auto(sec, 2);
    const move = along(sec.querySelector('.parcel'), sec.querySelector('.plant-a .phloem'));
    const o = { p: 0 };
    move(0);
    const { t, d } = DECK.at(tl, 2);
    tl.to(o, { p: 1, duration: d - 1.2, ease: 'power1.inOut', onUpdate: () => move(o.p) }, t + 1.1);
    return { tl, steps };
  });

  // Section 4: CO mRNA rises late in the day (clock-timed; simplified as the same in short and long days). The light period
  // widens from a short day (8-16 h) to a long day (4-20 h); the part of the curve inside the light fills, and the
  // CO protein bar is that filled area as a share of the long day's. Schematic: f(h) = exp(-((h - 20) / 3.5)^2).
  DECK.anim('coincide', (sec) => {
    const { tl, steps } = DECK.auto(sec, 3);
    const X = (h) => 90 + 25 * h, Y = (v) => 560 - 280 * v, BAR = 300;
    const f = (h) => Math.exp(-(((h - 20) / 3.5) ** 2));
    const area = (a, b) => {
      let s = 0;
      for (let h = a; h < b; h += 0.05) s += f(Math.min(b, h + 0.025)) * Math.min(0.05, b - h);
      return s;
    };
    const LD = area(4, 20);
    const pts = (a, b) => {
      const out = [];
      for (let h = a; h < b; h += 0.25) out.push(`${X(h).toFixed(1)} ${Y(f(h)).toFixed(1)}`);
      out.push(`${X(b).toFixed(1)} ${Y(f(b)).toFixed(1)}`);
      return out;
    };
    sec.querySelector('.co-curve').setAttribute('d', 'M' + pts(0, 24).join(' L'));
    const day = sec.querySelector('.day'), over = sec.querySelector('.overlap'), bar = sec.querySelector('.co-bar');
    const o = { a: 8, b: 16 };
    const put = () => {
      day.setAttribute('x', X(o.a));
      day.setAttribute('width', X(o.b) - X(o.a));
      over.setAttribute('d', `M${X(o.a)} 560 L` + pts(o.a, o.b).join(' L') + ` L${X(o.b)} 560 Z`);
      const v = area(o.a, o.b) / LD;
      bar.setAttribute('y', (560 - BAR * v).toFixed(1));
      bar.setAttribute('height', (BAR * v).toFixed(1));
    };
    put();
    const { t, d } = DECK.at(tl, 2);
    tl.to(o, { a: 4, b: 20, duration: d * 0.75, ease: 'power1.inOut', onUpdate: put }, t);
    return { tl, steps };
  });

  // Section 3: one clock (o.n, hours of night) drives the 24 h bar. Stop 1: the night shrinks from 10 h to 7 h and
  // the flowers close; stop 2: back to 10 h, and the flash (a build) keeps the plant leafy.
  DECK.anim('night', (sec) => {
    const { tl, steps } = DECK.auto(sec, 2);
    const X = (h) => 90 + 30 * h;
    const day = sec.querySelector('.bar-day'), night = sec.querySelector('.bar-night');
    const dayWord = sec.querySelector('.day-word'), len = sec.querySelector('.night-len');
    const o = { n: 10 };
    const put = () => {
      const x = X(24 - o.n);
      day.setAttribute('width', x - X(0));
      night.setAttribute('x', x);
      night.setAttribute('width', X(24) - x);
      dayWord.setAttribute('x', (X(0) + x) / 2);
      len.setAttribute('x', x + 14);
      len.textContent = `${Math.round(o.n)} h night`;
    };
    put();
    const a = DECK.at(tl, 1), b = DECK.at(tl, 2);
    tl.to(o, { n: 7, duration: 0.8, ease: 'power1.inOut', onUpdate: put }, a.t);
    tl.to([sec.querySelector('.flowers'), sec.querySelector('.chip-yes')], { autoAlpha: 0, duration: 0.4 }, a.t + 0.6);
    tl.to(o, { n: 10, duration: 0.8, ease: 'power1.inOut', onUpdate: put }, b.t);
    return { tl, steps };
  });

  // Section 5: FT dots flow along the phloem from the leaf to the tip. The flow is ambient (it runs while the section
  // is on screen and moves only cx/cy); a build reveals the group at stop 1.
  DECK.anim('ftflow', (sec) => {
    const { tl, steps } = DECK.auto(sec, 2);
    const path = sec.querySelector('.phloem'), L = DECK.strokeLength(path);
    const dots = [...sec.querySelectorAll('.dot')], o = { p: 0 };
    const put = () => dots.forEach((c, i) => {
      const pt = DECK.pointAt(path, L * ((o.p + i / dots.length) % 1));
      c.setAttribute('cx', pt.x.toFixed(1));
      c.setAttribute('cy', pt.y.toFixed(1));
    });
    put();
    let loop = null;
    DECK.onEnter(sec, () => {
      if (!loop) loop = gsap.to(o, { p: 1, duration: 6, repeat: -1, ease: 'none', onUpdate: put });
    });
    DECK.onLeave(sec, () => { if (loop) { loop.kill(); loop = null; o.p = 0; put(); } });
    return { tl, steps };
  });

  // Section 6: FT rises up the stem into the tip and docks beside FD on arrival.
  DECK.anim('tip', (sec) => {
    const { tl, steps } = DECK.auto(sec, 2);
    tl.fromTo(sec.querySelector('.ft-move'), { y: 240, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 0.3);
    return { tl, steps };
  });
})();
