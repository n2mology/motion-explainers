// What the audience can read on the current scene right now, plus its layout problems. Used by check.cjs and by the
// engine self-test (engine-fixture/, last slide), which keeps the clipping cases below from slipping back.
// Returns { text, off, small, hits, cut, notes }: off = text past the stage edge, small = text under minPx as drawn,
// hits = overlaps (with each other or the slide number), cut = a line that a box which clips shows only part of.
const { W, H } = require('./walk.cjs');

module.exports = (page, minPx = 22) => page.evaluate(({ W, H, MIN_PX }) => {
  const sec = DECK.current(), stage = DECK.tools.scale();
  // A host that scrolls (the guide) gives the window as view(): text scrolled wholly out of it isn't seen yet, and a line
  // the window edge cuts through is a fault, as with any other box that clips.
  const view = DECK.tools.view ? DECK.tools.view() : null;
  const shown = (el) => { for (let e = el; e && e !== sec.parentElement; e = e.parentElement) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || (!e.hasAttribute('data-loop') && +cs.opacity < 0.5) || shut(cs.clipPath)) return false; } return true; };
  // A clip-path inset that closes the box completely (a wipe before its step) hides the element.
  const shut = (cp) => { const m = /^inset\(([^)]*)\)/.exec(cp || ''); if (!m) return false;
    const v = m[1].split(/\s+/).map(parseFloat), [t, r = t, b = t, l = r] = v; return t + b >= 99 || l + r >= 99; };
  // On a scrolling host every section the window shows is read (the next section's top can share the window).
  const inView = (r) => r.bottom > view.top && r.top < view.bottom && r.right > view.left && r.left < view.right;
  const secs = view ? [...sec.parentElement.children].filter((sc) => sc.tagName === sec.tagName &&
    (sc === sec || inView(sc.getBoundingClientRect()))) : [sec];
  const items = [];
  secs.forEach((sc) => sc.querySelectorAll('*').forEach((el) => {
    if (el.closest('aside.notes, .notes, .step-marker')) return;
    const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!nodes.length || !shown(el)) return;
    // Transparent text (a bubble whose words give way to placeholder lines) is not seen.
    const col = /rgba?\(([^)]*)\)/.exec(getComputedStyle(el).color);
    if (!(el instanceof SVGElement) && col && col[1].split(/[\s,/]+/).length > 3 && parseFloat(col[1].split(/[\s,/]+/)[3]) === 0) return;
    const own = nodes.map((n) => n.textContent).join('').trim().replace(/\s+/g, ' ');
    // Rendered size: the CSS size times every scale on the way to the screen, in stage px.
    const fs = parseFloat(getComputedStyle(el).fontSize);
    let k = 1;
    if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); k = Math.hypot(m.c, m.d); }
    else if (el.offsetWidth && el.offsetHeight) { const r = el.getBoundingClientRect(); k = Math.min(r.width / el.offsetWidth, r.height / el.offsetHeight); }
    // Boxes: the line boxes of the text itself, not the element (padding and empty width don't collide).
    let raw = [];
    if (el instanceof SVGElement) raw = [el.getBoundingClientRect()];
    else nodes.forEach((n) => { const rg = document.createRange(); rg.selectNodeContents(n); raw.push(...rg.getClientRects()); });
    // The part of each line that every box on the way up which hides its overflow lets through (a transcript that
    // scrolls its old lines away). The clipped part decides what is seen; the whole line decides whether it runs off
    // the stage, since a wrapper that clips at the stage edge would otherwise hide the overrun.
    let vis = raw.map((b) => ({ left: b.left, right: b.right, top: b.top, bottom: b.bottom }));
    for (let e = el.parentElement; e && e !== sec.parentElement; e = e.parentElement) {
      const cs = getComputedStyle(e); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const c = e.getBoundingClientRect();
      vis = vis.map((b) => ({ left: Math.max(b.left, c.left), right: Math.min(b.right, c.right), top: Math.max(b.top, c.top), bottom: Math.min(b.bottom, c.bottom) }));
    }
    // The window clips along the scroll axis only: text off to its side is off the stage, and reported as such.
    const anc = vis;
    if (view) vis = vis.map((b) => ({ left: b.left, right: b.right, top: Math.max(b.top, view.top), bottom: Math.min(b.bottom, view.bottom) }));
    // Each line box is the font's whole content area, which reaches well past the glyphs at large sizes; keep the
    // band the letters occupy (0.9 x the drawn size, around the line's centre) so tight but clear stacks pass.
    const px = fs * k / stage, half = 0.45 * px;
    const lines = [];
    raw.forEach((b, i) => {
      const v = vis[i];
      if (!(v.right - v.left > 1 && v.bottom - v.top > 1)) return; // this line is clipped away entirely
      const c = (b.top + b.bottom) / 2 / stage;
      const band = { l: b.left / stage, r: b.right / stage, t: Math.max(b.top / stage, c - half), b: Math.min(b.bottom / stage, c + half) };
      const seen = { l: v.left / stage, r: v.right / stage, t: Math.max(band.t, v.top / stage), b: Math.min(band.b, v.bottom / stage) };
      lines.push({ band, seen, part: Math.max(0, seen.b - seen.t) / Math.max(1e-6, band.b - band.t) });
    });
    if (!lines.length) {
      // Current-section text the window hides (the lower part of a stop taller than the window) is still measured for
      // size and for running off the stage's sides, neither of which changes as the page scrolls.
      if (view && sc === sec && anc.some((v) => v.right - v.left > 1 && v.bottom - v.top > 1))
        items.push({ el, own, px, away: true, lines: raw.map((b) => ({ band: { l: b.left / stage, r: b.right / stage } })), boxes: [] });
      return;
    }
    items.push({ el, own, px, lines, boxes: lines.map((x) => x.seen).filter((b) => b.b - b.t > 1),
      okOverlap: !!el.closest('[data-overlap-ok]'), live: !!el.closest('[data-live-text]'), other: sc !== sec });
  }));
  const off = [], small = [], hits = [], cut = [];
  const meet = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;
  const reserved = DECK.tools.reserved().map((b) => ({ l: b.left / stage, t: b.top / stage, r: b.right / stage, b: b.bottom / stage }));
  items.forEach((it, i) => {
    const s = it.own.slice(0, 40);
    if (it.lines.some(({ band: b }) => b.l < -1 || b.t < -1 || b.r > W + 1 || b.b > H + 1)) off.push(s);
    // A line shown only in part (between a fifth and four fifths of its height) reads as a fault; whole lines
    // scrolled out of view, and lines that lose only a sliver, pass.
    // (A neighbouring section entering at the window's edge is mid-scroll by nature, so only the current one counts.)
    if (!it.other && it.lines.some((x) => x.part > 0.2 && x.part < 0.8)) cut.push(s);
    if (it.px < MIN_PX - 0.5) small.push(`"${it.own.slice(0, 30)}" (${it.px.toFixed(1)}px)`);
    if (!it.okOverlap && it.boxes.some((b) => reserved.some((z) => meet(b, z)))) hits.push(`"${s}" covers the slide number`);
    for (let j = i + 1; j < items.length; j++) {
      const o = items[j];
      if (it.okOverlap || o.okOverlap || it.el.contains(o.el) || o.el.contains(it.el)) continue;
      if (it.boxes.some((a) => o.boxes.some((b) => meet(a, b)))) hits.push(`"${s}" overlaps "${o.own.slice(0, 40)}"`);
    }
  });
  return { text: items.filter((i) => !i.live && !i.away).map((i) => i.own).join(' | '), off, small, hits, cut, notes: !!sec.querySelector('aside.notes') };
}, { W, H, MIN_PX: minPx });
