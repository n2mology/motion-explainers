// Engine self-test, run by `npm run check` on the templates (and by `npm test`). It drives the small fixture deck in
// engine-fixture/ and checks what the engine promises: going back into a slide shows it finished, Home replays,
// data-noclick, data-auto, a drag never counts as a click, onEnter/onLeave, the scene clock and DECK.tools.
// Returns a list of { name, pass, info }.
const fs = require('fs');
const path = require('path');
const { ensureVendor, serve } = require('./deck.cjs');
const { opener } = require('./walk.cjs');
const inspect = require('./inspect.cjs');

const FIX = path.join(__dirname, 'engine-fixture');

module.exports = async function engineTest(browser) {
  fs.rmSync(path.join(FIX, 'engine'), { recursive: true, force: true }); // always test the current engine
  ensureVendor(FIX);
  const { server, url } = await serve(FIX, 8110);
  const res = [];
  const ok = (name, pass, info) => res.push({ name, pass: !!pass, info });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  try {
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const open0 = opener(page, url);
    const open = async (q, hash) => { await open0(q, hash); await page.waitForTimeout(300); };
    const pos = () => page.evaluate(() => { const i = Reveal.getIndices(); return `${i.h}.${i.f === undefined || i.f < 0 ? 0 : i.f + 1}`; });
    const op = (id) => page.evaluate((id) => +getComputedStyle(document.getElementById(id)).opacity, id);

    // Back into a slide whose only build is step 0: finished at once. Home from further on: replays.
    await open('noauto', '#/1');
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(120);
    const a = await op('a0');
    ok('back into a slide shows it finished', a > 0.99, 'opacity 120 ms after entry = ' + a.toFixed(2));
    await open('noauto', '#/2');
    await page.keyboard.press('Home'); await page.waitForTimeout(120);
    const a2 = await op('a0');
    ok('Home replays the arrival', a2 < 0.9, 'opacity 120 ms after Home = ' + a2.toFixed(2));

    // data-noclick: a click doesn't advance, a key does. A click on a normal slide advances.
    await open('noauto', '#/1');
    await page.mouse.click(800, 600); await page.waitForTimeout(200);
    const p1 = await pos();
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200);
    const p2 = await pos();
    ok('data-noclick: a click is ignored, a key advances', p1 === '1.0' && p2 === '1.1', `${p1} -> ${p2}`);
    await open('noauto', '#/3');
    await page.mouse.click(1200, 700); await page.waitForTimeout(200);
    ok('a click advances on a normal slide', (await pos()) === '3.1', await pos());

    // data-auto: plays every build alone with ?auto; off under a test robot; stops after a step back.
    await open('auto', '#/2');
    await page.waitForTimeout(3500);
    ok('data-auto with ?auto reaches the last build alone', (await pos()) === '2.2', await pos());
    await open('', '#/2');
    await page.waitForTimeout(2500);
    ok('data-auto is off under a test robot', (await pos()) === '2.0', await pos());
    await open('auto', '#/2');
    await page.waitForFunction(() => Reveal.getIndices().f === 0, null, { timeout: 5000 });
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(2500);
    ok('data-auto stops after the presenter steps back', (await pos()) === '2.0', await pos());

    // Drag: moves, never advances, reports stage px with inertia; a plain click afterwards advances.
    await open('noauto', '#/3');
    const box = await page.evaluate(() => { const r = document.getElementById('drag').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.mouse.move(box.x, box.y); await page.mouse.down();
    for (let i = 1; i <= 10; i++) { await page.mouse.move(box.x + i * 12, box.y); await page.waitForTimeout(10); }
    await page.mouse.up(); await page.waitForTimeout(400);
    const P = await page.evaluate(() => window.P);
    ok('a drag never counts as a click', (await pos()) === '3.0', await pos());
    ok('a drag reports moves in stage px, with inertia', P.moves > 10 && P.dx > 120, `moves ${P.moves}, dx ${Math.round(P.dx)}`);
    await page.mouse.click(box.x, box.y + 100); await page.waitForTimeout(200);
    ok('a plain click after a drag advances', (await pos()) === '3.1', await pos());

    // onEnter/onLeave, the clock, and the tools hooks.
    await open('noauto', '#/0');
    await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400);
    const E = await page.evaluate(() => ({ en: P.enters.join(''), le: P.leaves.join(''), c: DECK.clock(document.getElementById('B')) }));
    ok('onEnter/onLeave fire', E.en === 'AB' && E.le === 'A', `enters ${E.en}, leaves ${E.le}`);
    ok('the clock restarts on entry', E.c > 0.2 && E.c < 1.5, 'clock ' + E.c.toFixed(2));
    await page.evaluate(() => DECK.tools.goto(3, 2)); await page.waitForTimeout(200);
    const T = await page.evaluate(() => ({ w: DECK.tools.where(), n: DECK.tools.total() }));
    ok('DECK.tools: goto, where and total agree', T.w.scene === 3 && T.w.step === 2 && T.n === 5, JSON.stringify(T));

    // What check reads through boxes that clip: an overrun hidden by a stage-sized wrapper still runs off the stage;
    // a line cut in half fails; a line scrolled away entirely is not seen; a whole line inside a clipping box passes.
    await open('noauto', '#/4');
    const I = await inspect(page);
    const has = (list, s) => list.some((x) => x.includes(s));
    ok('check: text past the stage edge inside a box that clips', has(I.off, 'E off past'), 'off: ' + I.off.join('; '));
    ok('check: a line a clipping box cuts in half', has(I.cut, 'E cut in half') && I.cut.length === 1, 'cut: ' + I.cut.join('; '));
    ok('check: a line scrolled out of view is not seen; a whole one is', !I.text.includes('E scrolled away') && I.text.includes('E whole line')
      && !has(I.off, 'E whole') && !has(I.hits, 'E '), 'text: ' + I.text + ' / hits: ' + I.hits.join('; '));
    ok('no page errors', !errs.length, errs.join(' | '));
  } finally {
    await page.close();
    server.close();
  }
  return res;
};
