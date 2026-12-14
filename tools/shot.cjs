// npm run shot <name> <scene>:<step>[@seconds] [more...]
//   Screenshots a scene at a known moment, with auto-advance off. Scenes count from 1; step 0 is the arrival.
//   Without @seconds it waits until the step has finished; with it, it shoots that many seconds after the press
//   (or after arrival, for step 0), so you can see a build halfway through. Writes <project>/_shots/<scene>-<step>[@s].png.
//   A project that loads three.js (modules/organic) is shot on the graphics card anyway; --gpu asks for it for any deck.
//   Through npm it needs a `--` first, or npm keeps the flag for itself: npm run shot <name> 1:2 -- --gpu
//   Examples:  npm run shot my-talk 3:2      npm run shot my-talk 1:0@0.4 1:0@1.2 4:1      npm run shot showcase/garden 2:2 -- --gpu
const fs = require('fs');
const path = require('path');
const { ROOT, resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch, renderer, deckArgs, GPU_ARGS, isWSL } = require('./lib/browser.cjs');
const { W, H, opener, settle, goto, where } = require('./lib/walk.cjs');

const friendly = (msg) => Object.assign(new Error(msg), { friendly: true });

main(async () => {
  const { words: args, opt } = readArgs({ usage: 'npm run shot <name> <scene>:<step>[@seconds] [more...] [-- --gpu]',
    max: Infinity, flags: ['--gpu'] });
  const gpu = !!opt.gpu;
  const specs = args.filter((a) => /^\d+:\d+(@\d+(\.\d+)?)?$/.test(a));
  const name = args.find((a) => !specs.includes(a));
  if (!specs.length) throw friendly('Say which moment to shoot, e.g.\n  npm run shot my-talk 3:2        (scene 3, after its 2nd click, finished)\n  npm run shot my-talk 3:2@0.5    (half a second after that click)');
  const deck = resolveDeck(name);
  ensureVendor(deck);
  const outDir = path.join(deck, '_shots');
  fs.mkdirSync(outDir, { recursive: true });
  const { server, url } = await serve(deck, 8130);
  const launchArgs = gpu ? GPU_ARGS : deckArgs(deck);
  const browser = await launch(launchArgs);
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const open = opener(page, url);
    if (launchArgs === GPU_ARGS) {
      const r = await renderer(page);
      const soft = /swiftshader|llvmpipe|software/i.test(r);
      console.log(`  WebGL: ${r}`);
      if (soft) console.log('  This is software rendering, not the graphics card: fine for errors, not for judging a 3D look.');
      if (soft && isWSL() && !process.env.DISPLAY) {
        console.log('  DISPLAY is not set in this terminal; under WSL, Chrome needs it to reach the graphics card (WSLg sets it).');
      }
    }
    for (const spec of specs) {
      const [, h, k, s] = spec.match(/^(\d+):(\d+)(?:@(.+))?$/).map((x, i) => (i && x !== undefined ? +x : x));
      await goto(page, open, h, k);
      const at = await where(page);
      if (at !== `${h}.${k}`) { console.log(`  ${spec}: there is no such step (the deck went to ${at})`); process.exitCode = 1; continue; }
      if (s === undefined) await settle(page); else await page.waitForTimeout(s * 1000);
      const file = path.join(outDir, `${h}-${k}${s === undefined ? '' : '@' + s}.png`);
      await page.screenshot({ path: file });
      console.log('  ' + path.relative(ROOT, file));
    }
    if (errs.length) { console.log('  Page errors:\n   - ' + errs.join('\n   - ')); process.exitCode = 1; }
  } finally { await browser.close(); server.close(); }
});
