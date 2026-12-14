// npm run share [name]  ->  writes <project>/_share/<title>.html: the whole talk in one file that opens offline
//   from a double-click, an email attachment or a USB stick.
//   1. Walks every step in a browser and measures the largest size each picture is drawn at.
//   2. Inlines every script, stylesheet, font, picture and data file as a data URL. Pictures drawn much smaller than
//      they are get re-encoded at twice their largest drawn size (sharp on a high-density screen, smaller file).
//      Third-party scripts go in unchanged, so their licence headers stay (GSAP's must; see NOTICE.md).
//   3. Refuses to write the file if a relative reference is left over, or if the asset register has problems.
//      Warns above about 20 MB.
//   4. Offline test: copies the file to an empty folder, cuts the network, opens it, presses through every step and
//      opens the speaker notes. Fails on any error, broken picture or request that leaves the file.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch, deckArgs } = require('./lib/browser.cjs');
const { W, H, READY_MS, opener, where, settle } = require('./lib/walk.cjs');
const { whereLines } = require('./lib/open.cjs');
const { requireAssets } = require('./lib/assets.cjs');

const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm', '.csv': 'text/csv', '.tsv': 'text/tab-separated-values',
  '.txt': 'text/plain', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.html': 'text/html' };
const ASSET = /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico|mp4|webm|mov|mp3|wav|ogg|m4a|json|csv|tsv|txt|js|mjs|css|woff2?|ttf|otf|glb|gltf|bin|html?)$/i;
const SHIPPED = /^(vendor|engine|modules)\//; // third-party and starter code: inlined unchanged, never rewritten
const WARN_MB = 20;
const friendly = (msg) => Object.assign(new Error(msg), { friendly: true });

main(async () => {
  const deck = resolveDeck(readArgs({ usage: 'npm run share [name]' }).words[0]);
  ensureVendor(deck);
  requireAssets(deck);
  const { server, url } = await serve(deck, 8170);
  const browser = await launch(deckArgs(deck));
  try {
    // 1. Walk every step: the largest drawn size of each picture, and the step list for the offline test.
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const open = opener(page, url);
    await open('noauto');
    const drawn = new Map(), steps = [];
    for (let guard = 0; guard < 500; guard++) {
      await settle(page);
      const at = await where(page);
      steps.push(at);
      const sizes = await page.evaluate((base) => {
        const stage = DECK.tools.scale(), out = [];
        DECK.current().querySelectorAll('img, image').forEach((el) => {
          const src = el.currentSrc || el.getAttribute('href') || el.getAttribute('xlink:href') || el.src;
          const r = el.getBoundingClientRect();
          if (src && r.width) out.push([new URL(src, base).href, r.width / stage, r.height / stage]);
        });
        return out;
      }, url + 'index.html');
      for (const [u, w, h] of sizes) {
        if (!u.startsWith(url)) continue;
        const rel = decodeURIComponent(u.slice(url.length).split(/[?#]/)[0]), o = drawn.get(rel) || [0, 0];
        drawn.set(rel, [Math.max(o[0], w), Math.max(o[1], h)]);
      }
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(80);
      if ((await where(page)) === at) break;
    }

    // Re-encode pictures drawn at less than half their size, in the browser (no image library needed).
    const smaller = new Map();
    for (const [rel, [w, h]] of drawn) {
      const ext = path.extname(rel).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue;
      const res = await page.evaluate(async ({ src, w, h, type }) => {
        const bmp = await createImageBitmap(await (await fetch(src)).blob());
        const k = Math.min(1, Math.max((2 * w) / bmp.width, (2 * h) / bmp.height));
        if (k > 0.75) return null; // not worth it
        const c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        const buf = new Uint8Array(await (await c.convertToBlob({ type, quality: 0.88 })).arrayBuffer());
        let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        return { b64: btoa(s), from: `${bmp.width}x${bmp.height}`, to: `${c.width}x${c.height}` };
      }, { src: url + rel, w, h, type: MIME[ext === '.jpg' ? '.jpeg' : ext] });
      if (!res) continue;
      const buf = Buffer.from(res.b64, 'base64');
      if (buf.length < fs.statSync(path.join(deck, rel)).size) smaller.set(rel, { buf, note: `${rel}: ${res.from} -> ${res.to}` });
    }
    await page.close();

    // 2. Inline. Every reference is resolved against the file it appears in; a file outside the project is refused.
    const left = [], inside = (abs) => abs === path.resolve(deck) || abs.startsWith(path.resolve(deck) + path.sep);
    const relOf = (abs) => path.relative(deck, abs).split(path.sep).join('/');
    const dataUrl = (abs) => {
      const rel = relOf(abs), ext = path.extname(abs).toLowerCase();
      const buf = smaller.has(rel) ? smaller.get(rel).buf : ext === '.css' ? Buffer.from(css(abs)) : fs.readFileSync(abs);
      return `data:${MIME[ext] || 'application/octet-stream'};base64,${buf.toString('base64')}`;
    };
    const resolve = (ref, baseDir) => {
      if (/^(data:|blob:|#|about:|mailto:|javascript:)/i.test(ref)) return null;
      if (/^(https?:)?\/\//i.test(ref)) return { outside: true };
      const abs = path.resolve(baseDir, decodeURIComponent(ref.split(/[?#]/)[0]));
      return inside(abs) && fs.existsSync(abs) && fs.statSync(abs).isFile() ? { abs } : { missing: true };
    };
    // Any quoted path or url() that names a file in the project becomes a data URL. What is left that still looks
    // like a file reference is reported, and the export is refused.
    const rewrite = (text, baseDir, where) => text
      .replace(/url\(\s*(["']?)([^"')\s]+)\1\s*\)/g, (m, q, ref) => { const r = resolve(ref, baseDir); if (!r) return m;
        if (r.abs) return `url("${dataUrl(r.abs)}")`; left.push(`${where}: url(${ref})${r.outside ? ' is on the internet' : ' is missing'}`); return m; })
      .replace(/(["'`])((?:\.{0,2}\/)?[\w\-.%/]+\.[a-z0-9]{2,5})\1/gi, (m, q, ref, at, all) => { if (!ASSET.test(ref)) return m; const r = resolve(ref, baseDir); if (!r) return m;
        if (r.abs) return q + dataUrl(r.abs) + q;
        if (ref.includes('/') || /=\s*$/.test(all.slice(Math.max(0, at - 3), at))) left.push(`${where}: "${ref}" is missing`); /* a bare "name.js" in prose is not a reference */
        return m; })
      .replace(/\b(?:src|href|poster)\s*=\s*(["'])((?:https?:)?\/\/[^"']+)\1/gi, (m, q, ref) => { if (!/<a\b[^>]*$/i.test(text.slice(0, text.indexOf(m)))) left.push(`${where}: ${ref} is on the internet`); return m; });
    const css = (abs) => {
      const rel = relOf(abs), src = fs.readFileSync(abs, 'utf8')
        .replace(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?\s*;/g, (m, ref) => { const r = resolve(ref, path.dirname(abs)); return r && r.abs ? css(r.abs) : m; });
      return rewrite(src, path.dirname(abs), rel);
    };
    const html = fs.readFileSync(path.join(deck, 'index.html'), 'utf8');
    const chunks = [];
    const hold = (s) => `\u0000${chunks.push(s) - 1}\u0000`;
    let out = html
      .replace(/<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>/gi, (tag) => { const ref = (tag.match(/\bhref=["']([^"']+)["']/) || [])[1]; const r = ref && resolve(ref, deck);
        if (!r || !r.abs) { left.push(`index.html: stylesheet ${ref}${r && r.outside ? ' is on the internet' : ' is missing'}`); return tag; }
        return hold(`<style>/* ${relOf(r.abs)} */\n${css(r.abs)}\n</style>`); })
      .replace(/<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi, (tag, a, ref, b) => { const r = resolve(ref, deck);
        if (!r || !r.abs) { left.push(`index.html: script ${ref}${r && r.outside ? ' is on the internet' : ' is missing'}`); return tag; }
        const rel = relOf(r.abs); let js = fs.readFileSync(r.abs, 'utf8');
        if (!SHIPPED.test(rel)) js = rewrite(js, deck, rel);
        return hold(`<script${a}${b}>/* ${rel} */\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`); });
    out = rewrite(out, deck, 'index.html').replace(/\u0000(\d+)\u0000/g, (m, i) => chunks[+i]);
    if (left.length) throw friendly('Not written: these references would break in a single file.\n  - ' + [...new Set(left)].join('\n  - ') +
      '\n  Save each file into the project folder and refer to it by a relative path.');

    // Third-party licence headers must survive (GSAP's licence requires its notice).
    const gsapFile = path.join(deck, 'vendor', 'gsap', 'gsap.min.js');
    if (fs.existsSync(gsapFile) && html.includes('vendor/gsap/')) {
      const head = (fs.readFileSync(gsapFile, 'utf8').match(/^\/\*![\s\S]*?\*\//) || [''])[0];
      if (!head || !out.includes(head)) throw friendly('Not written: the GSAP licence header did not survive inlining.');
    }

    const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || path.basename(deck)).replace(/[\\/:*?"<>|]+/g, '-').trim();
    const dir = path.join(deck, '_share'), file = path.join(dir, title + '.html');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, out);
    const mb = Buffer.byteLength(out) / 1e6;
    console.log(`\n${whereLines(file).join('\n')}\n  ${mb.toFixed(2)} MB, ${steps.length} steps`);
    smaller.forEach((s) => console.log('  re-encoded ' + s.note));
    if (mb > WARN_MB) console.log(`  warning: over ${WARN_MB} MB; some mail and chat tools refuse files this big. Look for large pictures or video.`);

    // 4. Offline test in an empty folder with the network cut.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'share-test-'));
    const copy = path.join(tmp, 'talk.html');
    fs.copyFileSync(file, copy);
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, offline: true });
    const fails = [];
    let notesWin = false;
    try {
      const p = await ctx.newPage();
      const watch = (pg, label) => {
        pg.on('pageerror', (e) => fails.push(`${label}: page error: ${e.message}`));
        pg.on('console', (m) => { if (m.type() === 'error') fails.push(`${label}: ${m.text()}`); });
        pg.on('request', (r) => { if (!/^(file|data|blob|about):/.test(r.url())) fails.push(`${label}: request outside the file: ${r.url().slice(0, 100)}`); });
      };
      watch(p, 'talk');
      const fileUrl = 'file:///' + copy.replace(/\\/g, '/').replace(/^\//, '');
      await p.goto(fileUrl + '?noauto');
      await p.waitForFunction(() => window.__DECK_READY === true, null, { timeout: READY_MS });
      await p.evaluate(() => document.fonts.ready);
      const seen = [];
      for (let guard = 0; guard < 500; guard++) {
        await settle(p);
        const at = await where(p);
        seen.push(at);
        const broken = await p.evaluate(() => [...DECK.current().querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth).length);
        if (broken) fails.push(`talk ${at}: ${broken} picture(s) didn't load`);
        await p.keyboard.press('ArrowRight');
        await p.waitForTimeout(80);
        if ((await where(p)) === at) break;
      }
      if (seen.join() !== steps.join()) fails.push(`talk: the single file has steps ${seen.length}, the project ${steps.length}`);
      // Speaker notes: open the notes window on scene 1 and check it shows that scene's notes (formats that have one).
      notesWin = await p.evaluate(() => !!DECK.tools.notesWindow);
      if (notesWin) {
        await p.keyboard.press('Home'); await p.waitForTimeout(300);
        const want = await p.evaluate(() => { const n = DECK.current().querySelector('aside.notes'); return n ? n.textContent.trim().replace(/\s+/g, ' ').slice(0, 40) : ''; });
        const [notes] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }), p.keyboard.press('s')]);
        watch(notes, 'notes window');
        await notes.waitForTimeout(2500);
        const got = await notes.evaluate(() => { const v = document.querySelector('.speaker-controls-notes .value'); return v ? v.textContent.trim().replace(/\s+/g, ' ') : ''; });
        if (want && !got.includes(want)) fails.push(`notes window: expected the notes of scene 1 ("${want}..."), got "${got.slice(0, 60)}"`);
      }
    } finally { await ctx.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
    if (fails.length) {
      console.log('\n  OFFLINE TEST FAILED (the file was written, but don\'t send it yet):'); [...new Set(fails)].forEach((f) => console.log('   - ' + f));
      process.exitCode = 1;
    } else console.log(`  Offline test PASS: opened from an empty folder with no network, all ${steps.length} steps${notesWin ? ' and the notes window' : ''} work.\n`);
  } finally { await browser.close(); server.close(); }
});
