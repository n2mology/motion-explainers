// npm run assets [name]  ->  checks <project>/assets.json against the files in the project and rewrites the
// "Pictures and media" table in SOURCES.md. The register's fields are described in tools/lib/assets.cjs.
// pdf and share refuse to run while it reports problems.
const path = require('path');
const { ROOT, resolveDeck, main, readArgs } = require('./lib/deck.cjs');
const { readAssets, writeSources } = require('./lib/assets.cjs');

main(async () => {
  const deck = resolveDeck(readArgs({ usage: 'npm run assets [name]' }).words[0]);
  const { list, errors, warns } = readAssets(deck);
  warns.forEach((w) => console.log('  warn:  ' + w));
  errors.forEach((e) => console.log('  ERROR: ' + e));
  const name = path.relative(ROOT, deck) || deck;
  if (errors.length) { console.log(`\n  assets ${name}: ${errors.length} problems; SOURCES.md not updated\n`); process.exitCode = 1; return; }
  if (!list.length) { console.log(`\n  assets ${name}: no pictures or media, nothing to register\n`); return; }
  const out = writeSources(deck, list);
  console.log(`\n  assets ${name}: ${list.length} registered (${list.filter((a) => a.show).length} shown); ${path.relative(ROOT, out)} updated\n`);
});
