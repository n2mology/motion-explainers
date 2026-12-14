/* The inspect layer for MODULES.organic: a light, plain card for the inspected subject that names it and says who
 * visits whom. Load it after module.js; the scene module uses it when opts.inspect is given.
 *
 * inspect: { about: { <key>: { name, latin, line } }, links: [{ flower: <key>, visitor: <key>, line }] }
 *   A key is a subject id, or any other name for a partner that isn't in the scene (butterflies, a caterpillar's food
 *   plant). Each link is one sourced pairing: the layer draws only the links it is given and never infers one.
 *   A partner that is a subject with a stop is a button that moves to that stop; any other partner is plain text.
 * A stop with card: 'right' puts its card bottom right, for a subject whose lower part sits behind the usual place.
 * A stop with links: true (and no subject) draws the visits on the scene: each visitor's name above the subjects it
 * visits, a line down to a ring on each, and the subject's name under its ring. Only links whose two ends are subjects
 * with stops are drawn; about[key].short, if given, is the name used there.
 * Body text is 26px, names 28px or larger, on the 1600x900 stage. The card fades in and out with the inspect weight. */
(function () {
  'use strict';
  const O = window.ORGANIC;
  if (!O) throw new Error('organic: load module.js before layer.js');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const CSS = '.organic-layer { position: absolute; left: 64px; bottom: 56px; max-width: 760px; color: #f4efe6;'
    + ' font: 400 26px/1.3 Inter, "Segoe UI", "Helvetica Neue", Arial, sans-serif; background: rgba(10,12,8,.62);'
    + ' border-left: 4px solid #e6b422; padding: 14px 22px 16px; visibility: hidden; opacity: 0; pointer-events: none; }'
    + ' .organic-layer.ol-right { left: auto; right: 64px; bottom: 96px; max-width: 520px; }'
    + ' .organic-layer p, .organic-layer ul { margin: 0; padding: 0; list-style: none; }'
    + ' .organic-layer .ol-name { font-size: 32px; line-height: 1.2; }'
    + ' .organic-layer .ol-name b { font-weight: 600; }'
    + ' .organic-layer .ol-name i { font-style: italic; color: #d9d2c3; margin-left: 10px; }'
    + ' .organic-layer .ol-line { margin-top: 6px; color: #e8e1d3; }'
    + ' .organic-layer .ol-head { margin-top: 12px; color: #e6b422; font-weight: 600; }'
    + ' .organic-layer li { margin-top: 4px; }'
    + ' .organic-layer button { font: inherit; font-weight: 600; color: #f4efe6; background: none; border: 0; padding: 0;'
    + ' cursor: pointer; text-decoration: underline; text-decoration-color: #e6b422; text-underline-offset: 4px; }'
    + ' .organic-layer button:focus-visible { outline: 2px solid #e6b422; outline-offset: 3px; }'
    + ' .organic-layer .ol-partner { font-weight: 600; }'
    + ' .organic-visits { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; display: none; }'
    + ' .organic-visits text { font: 600 28px Inter, "Segoe UI", "Helvetica Neue", Arial, sans-serif; text-anchor: middle;'
    + ' paint-order: stroke; stroke: rgba(5,7,4,.88); stroke-width: 7px; stroke-linejoin: round; }'
    + ' .organic-visits .ov-who { fill: #dcc6f0; } .organic-visits .ov-plant { fill: #f4efe6; }'
    + ' .organic-visits path { fill: none; stroke: #c7a6e2; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; }'
    + ' .organic-visits circle { fill: none; stroke: #e6b422; stroke-width: 3.5; }';
  const SVG = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, text) => {
    const e = document.createElementNS(SVG, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
    if (text) e.textContent = text;
    return e;
  };

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  /* wrap: the module's root; ctx: { stops, from }. Returns { update(v) } for the module's frame. */
  O.layer = function (wrap, opts, ctx) {
    if (!document.getElementById('organic-layer-css')) {
      const st = el('style');
      st.id = 'organic-layer-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    const about = opts.about || {}, links = opts.links || [], stops = ctx.stops;
    const stopOf = (key) => stops.findIndex((s) => s.subject === key);
    const goto = (k) => {
      const t = window.DECK && DECK.tools;
      if (t && t.where && t.goto) t.goto(t.where().scene, ctx.from + k + 1);
    };

    function partner(key, line) {
      const li = el('li'), a = about[key] || { name: key }, k = stopOf(key);
      if (k >= 0) {
        const b = el('button', null, a.name);
        b.type = 'button';
        b.addEventListener('click', (e) => { e.stopPropagation(); goto(k); });
        li.appendChild(b);
      } else li.appendChild(el('span', 'ol-partner', a.name));
      if (line) li.appendChild(document.createTextNode(': ' + line));
      return li;
    }

    /* One card per stop: the subject's name and line, then who visits it or what it visits. */
    const cards = stops.map((s) => {
      const key = s.subject, a = about[key];
      if (!a) return null;
      const card = el('div', s.card === 'right' ? 'organic-layer ol-right' : 'organic-layer');
      const name = el('p', 'ol-name');
      name.appendChild(el('b', null, a.name));
      if (a.latin) name.appendChild(el('i', null, a.latin));
      card.appendChild(name);
      if (a.line) card.appendChild(el('p', 'ol-line', a.line));
      [['flower', 'visitor', 'Visited by'], ['visitor', 'flower', 'Visits']].forEach(([self, other, head]) => {
        const mine = links.filter((l) => l[self] === key);
        if (!mine.length) return;
        card.appendChild(el('p', 'ol-head', head));
        const ul = el('ul');
        mine.forEach((l) => ul.appendChild(partner(l[other], l.line)));
        card.appendChild(ul);
      });
      wrap.appendChild(card);
      return card;
    });

    /* The visits picture, for a stop with links: true. */
    const vk = stops.findIndex((s) => s.links && !s.subject);
    const shortOf = (key) => (about[key] && (about[key].short || about[key].name)) || key;
    const drawn = links.filter((l) => stopOf(l.flower) >= 0 && stopOf(l.visitor) >= 0);
    let visits = null;
    if (vk >= 0 && drawn.length) {
      const root = svg('svg', { class: 'organic-visits', viewBox: '0 0 1600 900', preserveAspectRatio: 'none',
        'aria-hidden': 'true' });
      const plants = {}, who = {};
      drawn.forEach((l) => {
        if (!plants[l.flower]) {
          plants[l.flower] = { ring: root.appendChild(svg('circle', { r: 34 })),
            name: root.appendChild(svg('text', { class: 'ov-plant' }, shortOf(l.flower))) };
        }
        if (!who[l.visitor]) who[l.visitor] = { to: [], paths: [] };
        who[l.visitor].to.push(l.flower);
        who[l.visitor].paths.push(root.insertBefore(svg('path', { pathLength: 1 }), root.firstChild));
      });
      Object.keys(who).forEach((key) => { who[key].name = root.appendChild(svg('text', { class: 'ov-who' }, shortOf(key))); });
      wrap.appendChild(root);
      visits = { root, plants, who };
    }
    function drawVisits(w, project) {
      /* display, not visibility: the parts set their own visibility, which would show through a hidden root. */
      visits.root.style.display = w > 0 && project ? 'block' : 'none';
      if (!(w > 0) || !project) return;
      const at = {};
      Object.keys(visits.plants).forEach((key) => {
        const p = project(key), e = visits.plants[key];
        at[key] = p;
        [e.ring, e.name].forEach((n) => n.setAttribute('visibility', p ? 'visible' : 'hidden'));
        if (!p) return;
        e.ring.setAttribute('cx', p[0]); e.ring.setAttribute('cy', p[1]); e.ring.style.opacity = w;
        e.name.setAttribute('x', p[0]); e.name.setAttribute('y', p[1] + 72); e.name.style.opacity = w;
      });
      Object.keys(visits.who).forEach((key) => {
        const e = visits.who[key], ps = e.to.map((f) => at[f]).filter(Boolean);
        e.name.setAttribute('visibility', ps.length ? 'visible' : 'hidden');
        if (!ps.length) { e.paths.forEach((n) => n.setAttribute('visibility', 'hidden')); return; }
        const x = clamp(ps.reduce((a, p) => a + p[0], 0) / ps.length, 180, 1420);
        const y = Math.max(64, Math.min(...ps.map((p) => p[1])) - 130);
        e.name.setAttribute('x', x); e.name.setAttribute('y', y); e.name.style.opacity = w;
        e.to.forEach((f, i) => {
          const p = at[f], n = e.paths[i];
          n.setAttribute('visibility', p ? 'visible' : 'hidden');
          if (!p) return;
          const y0 = y + 14, y1 = p[1] - 36, ym = (y0 + y1) / 2;
          n.setAttribute('d', `M${x},${y0} C${x},${ym} ${p[0]},${ym} ${p[0]},${y1}`);
          n.style.strokeDashoffset = 1 - w;
        });
      });
    }

    let shown = [];
    return {
      cards,
      /* v: the module's timeline position (0 = wide, k = stop k). A card is fully shown while its stop is settled
       * and fades out across the first and last quarter of the ease to or from it. project(key) places a subject on
       * the stage, for the visits picture. */
      update(v, project) {
        if (visits) drawVisits(clamp(2 - Math.abs(v - (vk + 1)) * 4, 0, 1), project);
        cards.forEach((card, k) => {
          if (!card) return;
          const w = clamp(2 - Math.abs(v - (k + 1)) * 4, 0, 1);
          if (shown[k] === w) return;
          shown[k] = w;
          card.style.opacity = w;
          card.style.visibility = w > 0 ? 'visible' : 'hidden';
          card.style.pointerEvents = w > 0.5 ? 'auto' : 'none';
        });
      },
    };
  };
})();
