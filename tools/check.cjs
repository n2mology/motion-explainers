// npm run check [name]  ->  tests a project in a real (headless) browser and writes screenshots to <project>/_check/.
//  1. Forward walk: every scene and build step, one press each, waiting for each to settle. Fails on:
//     - a press that skips or repeats a step;
//     - text smaller than 22px as drawn (after scaling, SVG included);
//     - text that runs off the stage, overlaps other text or the slide-number zone (mark an intended overlap
//       with data-overlap-ok on either element);
//     - browser errors, missing files, and any request to the internet (a talk must run offline).
//     Text the viewer can't see is skipped: hidden, faded, coloured transparent, or scrolled out of a box that clips.
//     A line that a box which clips shows only in part fails; text that runs past the stage edge fails even when a
//     clipping box hides the overrun.
//  2. Backward walk: every step must show the same text going back. Then each scene is entered cold from the next one.
//     Text that an ambient keeps rearranging (a spinning globe's labels) is left out of this comparison: put
//     data-live-text on its container.
//  3. Fast clicking: presses as fast as a nervous presenter; no press may be lost.
//  On the templates (or with --engine) it first runs the engine self-test (tools/lib/engine-test.cjs).
// Exits with code 1 if anything fails. Open <project>/_check/index.html to flip through the screenshots.
const fs = require('fs');
const path = require('path');
const { ROOT, TEMPLATES, resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch, deckArgs } = require('./lib/browser.cjs');
const { W, H, opener, where, settle } = require('./lib/walk.cjs');
const engineTest = require('./lib/engine-test.cjs');
const inspectPage = require('./lib/inspect.cjs');

const MIN_PX = 22;

main(async () => {
  const { words, opt } = readArgs({ usage: 'npm run check [name] [-- --engine]', flags: ['--engine'] });
  const deck = resolveDeck(words[0]);
  const withEngine = opt.engine || path.resolve(deck).startsWith(TEMPLATES + path.sep);
  ensureVendor(deck);
  const outDir = path.join(deck, '_check');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const { server, url } = await serve(deck, 8070);
  // On a machine without a usable graphics card (WSL, many Linux boxes) Chrome draws WebGL in software; this flag
  // opts in, so 3D scenes keep working as Chrome retires the automatic fallback.
  const browser = await launch(deckArgs(deck, ['--enable-unsafe-swiftshader']));
  const fails = [], warns = [];
  try {
    if (withEngine) {
      const res = await engineTest(browser);
      const bad = res.filter((r) => !r.pass);
      console.log(`\n  engine self-test: ${res.length - bad.length}/${res.length} pass`);
      bad.forEach((r) => fails.push(`engine: ${r.name} (${r.info})`));
    }
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    // "Failed to load resource" carries no file name; the response and requestfailed handlers report the path instead.
    // Chrome's own graphics-driver notes (software WebGL, "GPU stall due to ReadPixels") describe the machine, not the talk.
    const MACHINE = /^Failed to load resource|GL Driver Message \(.*Performance|Automatic fallback to software WebGL/;
    page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !MACHINE.test(m.text())) fails.push(`browser ${m.type()}: ${m.text()}`); });
    page.on('response', (r) => { const u = r.url(); if (r.status() >= 400 && u.startsWith(url) && !/\/favicon\.ico$/.test(u)) fails.push(`missing file: ${u.replace(url, '').split('?')[0]} (${r.status()})`); });
    page.on('pageerror', (e) => fails.push(`page error: ${e.message}`));
    page.on('requestfailed', (r) => { if (r.url().startsWith(url)) fails.push(`missing file: ${r.url().replace(url, '').split('?')[0]}`); });
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(url) && !/^(data|blob|about):/.test(u)) fails.push(`request to the internet (the talk must run offline): ${u.slice(0, 100)}`); });
    const open = opener(page, url);

    const inspect = () => inspectPage(page, MIN_PX);

    // 1. Forward walk, one press per step
    await open();
    const fwd = [];
    for (let guard = 0; guard < 500; guard++) {
      await settle(page);
      const at = await where(page), info = await inspect();
      const file = `step-${String(fwd.length + 1).padStart(3, '0')}-${at}.png`;
      await page.screenshot({ path: path.join(outDir, file) });
      fwd.push({ at, file, ...info });
      if (info.off.length) fails.push(`${at}: text runs off the stage: ${info.off.join('; ')}`);
      if (info.small.length) fails.push(`${at}: text under ${MIN_PX}px as drawn: ${info.small.join('; ')}`);
      if (info.cut.length) fails.push(`${at}: a box that clips shows only part of a line: ${info.cut.join('; ')}`);
      if (info.hits.length) fails.push(`${at}: ${info.hits.join('; ')}`);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(80);
      const next = await where(page);
      if (next === at) break;
      const [s, k] = at.split('.').map(Number), [s2, k2] = next.split('.').map(Number);
      if (!((s2 === s && k2 === k + 1) || (s2 === s + 1 && k2 === 0))) { fails.push(`one press went from ${at} to ${next} (expected one step)`); break; }
    }
    const scenes = await page.evaluate(() => DECK.tools.total());
    const noNotes = [...new Set(fwd.filter((s) => !s.notes).map((s) => s.at.split('.')[0]))];
    if (noNotes.length) warns.push(`scenes without speaker notes: ${noNotes.join(', ')}`);

    // 2. Backward walk from the last step
    for (let i = fwd.length - 2; i >= 0; i--) {
      await page.keyboard.press('ArrowLeft');
      await settle(page);
      const at = await where(page), info = await inspect();
      if (at !== fwd[i].at) { fails.push(`going back: expected step ${fwd[i].at}, landed on ${at}`); break; }
      if (info.text !== fwd[i].text) fails.push(`${at}: shows different text when entered going back:\n      forward:  ${fwd[i].text.slice(0, 120)}\n      backward: ${info.text.slice(0, 120)}`);
    }

    // 2b. Cold backward entry: load scene h+1 fresh, press Left, compare with scene h's last forward step
    const lastOf = new Map(); fwd.forEach((s) => lastOf.set(s.at.split('.')[0], s));
    for (let h = 1; h < scenes; h++) {
      await open('', `#/${h}`); await settle(page);
      await page.keyboard.press('ArrowLeft'); await settle(page);
      const at = await where(page), want = lastOf.get(String(h)), info = await inspect();
      if (!want || at !== want.at) { fails.push(`back from scene ${h + 1} (fresh): landed on ${at}, expected ${want && want.at}`); continue; }
      if (info.text !== want.text) fails.push(`scene ${h}: entered backwards for the first time, it shows different text:\n      forward:  ${want.text.slice(0, 120)}\n      backward: ${info.text.slice(0, 120)}`);
    }

    // 3. Fast clicking: one press every 60 ms must still reach the last step
    await open();
    const t0 = Date.now();
    for (let i = 1; i < fwd.length; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60); }
    await settle(page);
    const end = await where(page);
    if (end !== fwd[fwd.length - 1].at) fails.push(`fast clicking lost presses: ended on ${end}, expected ${fwd[fwd.length - 1].at}`);
    const fastSec = ((Date.now() - t0) / 1000).toFixed(1);

    // Contact sheet
    fs.writeFileSync(path.join(outDir, 'index.html'), '<!doctype html><meta charset="utf-8"><title>check</title><style>body{font:14px system-ui;background:#222;color:#ddd;margin:16px}img{width:400px;margin:4px;vertical-align:top}figure{display:inline-block;margin:0}</style>' +
      fwd.map((s) => `<figure><img src="${s.file}" alt=""><figcaption>${s.at}</figcaption></figure>`).join(''));

    console.log(`\n  ${path.relative(ROOT, deck) || deck}: ${scenes} scenes, ${fwd.length} build steps, fast-click run ${fastSec}s`);
    console.log(`  Screenshots: ${path.relative(ROOT, outDir)}${path.sep}index.html`);
    warns.forEach((w) => console.log('  note: ' + w));
    if (fails.length) { console.log('\n  FAILED:'); collapse([...new Set(fails)]).forEach((f) => console.log('   - ' + f)); process.exitCode = 1; }
    else console.log('  PASS: no errors or outside requests; text is 22px or larger, on the stage and clear of other text; one step per press; back and fast clicking behave.\n');
  } finally { await browser.close(); server.close(); }
});

// The same fault on several steps of one scene ("3.0: x", "3.1: x" ...) becomes one line: "3.0-3.5: x".
function collapse(lines) {
  const out = [], seen = new Map();
  for (const l of lines) {
    const m = /^(\d+)\.(\d+): ([\s\S]*)$/.exec(l);
    if (!m) { out.push(l); continue; }
    const key = m[1] + '|' + m[3];
    if (seen.has(key)) { seen.get(key).last = m[2]; continue; }
    const e = { scene: m[1], first: m[2], last: m[2], msg: m[3] };
    seen.set(key, e); out.push(e);
  }
  return out.map((e) => typeof e === 'string' ? e : `${e.scene}.${e.first}${e.last !== e.first ? `-${e.scene}.${e.last}` : ''}: ${e.msg}`);
}
