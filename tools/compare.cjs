// npm run compare <name> [image files...] [-- --width 800 --cols 2]   (npm keeps --flags for itself unless a `--` comes first)
//   Puts a project's latest shots beside its reference images, one labelled sheet, for judging realism by eye:
//   light through tissue, fine hairs, variation from unit to unit. Shots come from <project>/_shots/ (npm run shot),
//   references from <project>/_refs/ (photos or pages you may look at but not publish). Name image files to choose
//   them instead. Writes <project>/_compare/<time>.png; _shots, _refs and _compare stay out of git.
//   Examples:  npm run compare showcase/garden      npm run compare showcase/garden _shots/2-1.png _refs/bee.jpg -- --width 640
const fs = require('fs');
const path = require('path');
const { ROOT, resolveDeck, main } = require('./lib/deck.cjs');
const { launch } = require('./lib/browser.cjs');

const IMG = /\.(png|jpe?g|webp)$/i;
const friendly = (msg) => Object.assign(new Error(msg), { friendly: true });

main(async () => {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : +args.splice(i, 2)[1]; };
  const width = opt('--width', 800), cols = opt('--cols', 2);
  const name = args.find((a) => !IMG.test(a));
  const deck = resolveDeck(name);
  let files = args.filter((a) => IMG.test(a)).map((f) => (fs.existsSync(f) ? path.resolve(f) : path.join(deck, f)));
  if (!files.length) {
    const newest = (dir, n) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => IMG.test(f)).map((f) => path.join(dir, f))
      .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs).slice(0, n) : []);
    files = newest(path.join(deck, '_shots'), 4).concat(newest(path.join(deck, '_refs'), 4));
  }
  if (!files.length) throw friendly('Nothing to compare. Shoot first (npm run shot ' + path.basename(deck) + ' 1:1), and put reference images in '
    + path.relative(ROOT, path.join(deck, '_refs')) + '/.');
  const missing = files.filter((f) => !fs.existsSync(f));
  if (missing.length) throw friendly('Not found: ' + missing.join(', '));
  const type = (f) => ({ '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' })[path.extname(f).toLowerCase()];
  const tiles = files.map((f) => ({ label: path.relative(deck, f).replace(/\\/g, '/'),
    src: `data:${type(f)};base64,${fs.readFileSync(f).toString('base64')}` }));
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#111;font:16px/1.2 sans-serif;color:#ddd}
    .g{display:grid;grid-template-columns:repeat(${cols},${width}px);gap:6px;padding:6px}
    figure{margin:0}img{width:${width}px;display:block}figcaption{padding:4px 2px}</style><div class="g">`
    + tiles.map((t) => `<figure><img src="${t.src}"><figcaption>${t.label.replace(/</g, '&lt;')}</figcaption></figure>`).join('') + '</div>';
  const outDir = path.join(deck, '_compare');
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '.png');
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: cols * (width + 6) + 6, height: 400 } });
    await page.setContent(html);
    await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))));
    await page.screenshot({ path: out, fullPage: true });
  } finally { await browser.close(); }
  console.log('  ' + path.relative(ROOT, out));
});
