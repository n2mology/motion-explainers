/* The garden frame: MODULES.organic with the garden, a coneflower, the bee, a maypop, a milkweed with a zebra swallowtail on it, and the inspect layer. */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  /* The ease into an inspected subject: mid is the owner's pick; ?pace= tries the others. */
  const PACES = { slow: { seconds: 4.8, ease: 'power2.inOut' }, mid: { seconds: 3.2, ease: 'power2.inOut' },
    fast: { seconds: 2.2, ease: 'power3.inOut' } };
  DECK.anim('garden', (sec) => {
    const subjects = [{ type: 'coneflower', id: 'flower', at: [0, 0, 0], seed: 3 }];
    /* The bee works the coneflower, then flies to the maypop and back (visit), working the maypop on the side the bee
     * and maypop stops look from, so the column doesn't hide it. */
    if (window.ORGANIC.subjects.bumblebee) {
      subjects.push({ type: 'bumblebee', id: 'bee', on: 'flower', visit: window.ORGANIC.subjects.maypop ? 'maypop' : null,
        visitFrom: 0.7 });
    }
    /* The maypop to the left of the coneflower, leaning and facing toward the wide view's camera. */
    if (window.ORGANIC.subjects.maypop) subjects.push({ type: 'maypop', id: 'maypop', at: [-0.25, 0, 0.2], face: 0.35, seed: 5 });
    /* The milkweed right of the coneflower and a little behind it. */
    const has0 = (id) => subjects.some((s) => s.id === id);
    if (window.ORGANIC.subjects.milkweed) subjects.push({ type: 'milkweed', id: 'milkweed', at: [0.34, 0, -0.32], face: 0.4, seed: 7 });
    /* The zebra swallowtail takes nectar on the milkweed's top umbel. */
    if (window.ORGANIC.subjects.swallowtail && has0('milkweed')) {
      subjects.push({ type: 'swallowtail', id: 'swallowtail', on: 'milkweed', heading: 0.5 });
    }
    /* The eastern fence lizard basks on the porch's top rail, in the low sun (listed last: rng seeds go by index). */
    if (window.ORGANIC.subjects.lizard) subjects.push({ type: 'lizard', id: 'lizard', perch: { on: 'rail', x: 0.6 }, yaw: 0.12, seed: 11 });
    /* A brown tabby rests in a loaf on the deck at the top of the porch step, facing the low sun (listed after the lizard). */
    if (window.ORGANIC.subjects.cat) subjects.push({ type: 'cat', id: 'cat', perch: { on: 'nook', x: -0.55 }, yaw: 2.3, seed: 13 });
    const stops = [{ subject: 'flower', view: { target: 'flower', dist: 0.2, az: 0.55, el: -0.08, fov: 30 } }];
    const has = (id) => subjects.some((s) => s.id === id);
    if (has('bee')) stops.push({ subject: 'bee', view: { target: 'bee', dist: 0.045, az: 0.9, el: 0.5, fov: 30 } });
    if (has('maypop')) {
      stops.push({ subject: 'maypop', view: { target: 'maypop', dist: 0.15, az: 0.5, el: 0.42, fov: 30 } });
    }
    /* The milkweed's lower umbel sits where the card usually goes: its card goes bottom right. */
    if (has('milkweed')) {
      stops.push({ subject: 'milkweed', card: 'right', view: { target: 'milkweed', dist: 0.28, az: 0.45, el: 0.05, fov: 30 } });
    }
    /* Low and side-on, so the near hindwing shows its underside (the red stripe) instead of an edge. */
    if (has('swallowtail')) {
      stops.push({ subject: 'swallowtail', view: { target: 'swallowtail', dist: 0.15, az: 0, el: 0.08, fov: 30 } });
    }
    /* From the porch side, looking out over the garden, with the sun raking across the scales. */
    if (has('lizard')) stops.push({ subject: 'lizard', view: { target: 'lizard', dist: 0.2, az: 3.25, el: 0.28, fov: 30 } });
    if (has('cat')) stops.push({ subject: 'cat', view: { target: 'cat', dist: 0.7, az: 3.9, el: 0.25, fov: 30 } });
    /* The last click pulls back to the whole garden, a little higher than the wide view so the milkweed's top umbel
     * leaves room above it, and draws who visits whom on it. */
    const wide = { target: [0, 0.4, 0], dist: 1.35, az: 0.35, el: 0.08, fov: 34 };
    stops.push({ links: true, view: { target: [0, 0.56, 0], dist: 1.6, az: 0.35, el: 0.1, fov: 34 } });
    /* The inspect layer: names, and only the sourced pairings (plan pairings 1 and 2; sources in SOURCES.md). */
    const inspect = {
      about: {
        flower: { name: 'Purple coneflower', latin: 'Echinacea purpurea', line: 'Native in parts of Middle and East Tennessee.' },
        bee: { name: 'Common eastern bumble bee', short: 'Bumble bee', latin: 'Bombus impatiens' },
        butterflies: { name: 'Many kinds of butterfly' },
        maypop: { name: 'Maypop (purple passionflower)', short: 'Maypop', latin: 'Passiflora incarnata',
          line: "Tennessee's state wildflower. Its flowers need cross-pollination." },
        swallowtail: { name: 'Zebra swallowtail', latin: 'Protographium marcellus', line: "Tennessee's state butterfly." },
        lizard: { name: 'Eastern fence lizard', latin: 'Sceloporus undulatus', line: 'Found statewide; basks on fences and woodpiles.' },
        cat: { name: 'Domestic cat', latin: 'Felis catus', line: 'A brown mackerel tabby, resting.' },
        milkweed: { name: 'Common milkweed', latin: 'Asclepias syriaca', line: 'Native in Middle and East Tennessee, and Shelby County.' },
      },
      links: [{ flower: 'flower', visitor: 'bee', line: 'collects pollen from the disc florets' },
        { flower: 'flower', visitor: 'butterflies' },
        { flower: 'maypop', visitor: 'bee', line: 'comes for nectar and pollen, and is one of its pollinators' },
        { flower: 'milkweed', visitor: 'swallowtail', line: 'takes nectar from its flowers' }],
    };
    const m = MODULES.organic(sec.querySelector('.stage3d'), {
      subjects, stops, seed: 2, inspect,
      /* The border keeps tall plants out of circles round each subject (garden.js's defaults cover the coneflower). */
      backdrop: { type: 'garden', bed: [0, 0, 0.5],
        border: { clear: [[0, 0, 0.3], [0.2, 0.32, 0.3], [0.02, -0.45, 0.32], [-0.25, 0.2, 0.22], [0.39, -0.21, 0.26]] } },
      views: { wide },
      wind: { dir: [1, 0.3], strength: 0.07 },
      pace: PACES[params.get('pace')] || PACES.mid,
      light: { sun: { az: 3.3, el: 0.28 } },
    });
    if (!sec.dataset.min) sec.dataset.min = m.min.join(',');
    const b = DECK.auto(sec, m.last);
    m.play(b.tl, (k) => DECK.at(b.tl, k));
    /* The title over the wide view leaves with the first click. */
    const title = sec.querySelector('.garden-title');
    if (title && m.last > 0) b.tl.to(title, { autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, DECK.at(b.tl, 1).t);
    b.ambient = m.ambient;
    window.__organic = m.debug;
    return b;
  });
})();
