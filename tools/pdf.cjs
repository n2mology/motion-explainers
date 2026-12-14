// npm run pdf [name]  ->  writes <deck>/<title>.pdf, one page per slide with every build shown.
const fs = require('fs');
const path = require('path');
const { resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch, deckArgs } = require('./lib/browser.cjs');
const { whereLines } = require('./lib/open.cjs');
const { requireAssets } = require('./lib/assets.cjs');

main(async () => {
  const deck = resolveDeck(readArgs({ usage: 'npm run pdf [name]' }).words[0]);
  ensureVendor(deck);
  requireAssets(deck); // every picture registered, none marked "show": false in use
  const { server, url } = await serve(deck, 8090);
  const browser = await launch(deckArgs(deck));
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    await page.goto(url + 'index.html?print-pdf');
    await page.waitForFunction(() => window.__DECK_READY === true && document.querySelectorAll('.pdf-page').length > 0, null, { timeout: 60000 }); // software 3D can be slow to start
    await page.waitForTimeout(1500); // canvases draw their final frame
    const pages = await page.evaluate(() => document.querySelectorAll('.pdf-page').length);
    const title = ((await page.title()) || path.basename(deck)).replace(/[\\/:*?"<>|]+/g, '-').trim();
    const out = path.join(deck, title + '.pdf');
    await page.pdf({ path: out, printBackground: true, preferCSSPageSize: true });
    console.log(`\n${whereLines(out).join('\n')}\n  ${pages} pages, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB` + (problems.length ? `\n  Browser errors:\n   - ${problems.join('\n   - ')}` : '') + '\n');
    if (problems.length) process.exitCode = 1;
  } finally { await browser.close(); server.close(); }
});
