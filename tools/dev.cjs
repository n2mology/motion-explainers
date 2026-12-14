// npm run dev [name]  ->  serves a deck on 127.0.0.1 and opens it in your browser.
// With no name it opens your newest project in projects/, or the demo. Add --no-open to only print the address.
// It keeps serving until stopped, and says whether the browser opened (under WSL, the Windows browser).
const path = require('path');
const { ROOT, resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { openInBrowser } = require('./lib/open.cjs');

main(async () => {
  const { words, opt } = readArgs({ usage: 'npm run dev [name] [-- --no-open]', flags: ['--no-open'] });
  const deck = resolveDeck(words[0]);
  ensureVendor(deck);
  const { url } = await serve(deck);
  console.log(`\n  ${path.relative(ROOT, deck) || deck}  ->  ${url}\n` +
    '  Keys: right arrow / space / click = next build, left = back, S = speaker notes, F = full screen, Esc = overview\n' +
    '  Edits show up when you reload the page. Stop with Ctrl+C.\n');
  if (!opt['no-open']) {
    const { opened, tried } = await openInBrowser(url);
    console.log(opened ? `  Opened in your browser: ${url}\n`
      : `  Couldn't open a browser from here. Tried:\n${tried.map((t) => '   - ' + t).join('\n')}\n  Open this address in your browser: ${url}\n`);
  }
});
