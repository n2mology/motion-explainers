// npm run upgrade <name> [-- --apply]
//   A project keeps the engine, modules, libraries and fonts it was made with (STATE.md says which starter version), so updating
//   the starter never changes it. This shows what a refresh would change: the files that differ, and the CHANGELOG
//   entries since the project's version. With --apply it keeps the old copies in _upgrade-backup/<version>/ and
//   refreshes engine/, modules/ and vendor/. The project's own files (index.html, css/, js/, pictures) are never touched.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ROOT, VERSION, resolveDeck, ensureVendor, main, readArgs } = require('./lib/deck.cjs');

const list = (dir, root = dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? list(path.join(dir, d.name), root) : [path.relative(root, path.join(dir, d.name)).split(path.sep).join('/')]);
const lines = (b) => b.toString('utf8').split('\n');

function diff(oldBuf, newBuf) {
  const a = lines(oldBuf), b = lines(newBuf), count = new Map();
  a.forEach((l) => count.set(l, (count.get(l) || 0) + 1));
  let same = 0;
  b.forEach((l) => { const c = count.get(l); if (c) { same++; count.set(l, c - 1); } });
  return `-${a.length - same} +${b.length - same} lines`;
}

main(async () => {
  const { words, opt } = readArgs({ usage: 'npm run upgrade <name> [-- --apply]', flags: ['--apply'] });
  const apply = !!opt.apply, name = words[0];
  if (!name) throw Object.assign(new Error('Name the project to upgrade, e.g.\n  npm run upgrade my-talk'), { friendly: true });
  const deck = resolveDeck(name);
  const stateFile = path.join(deck, 'STATE.md');
  const state = fs.existsSync(stateFile) ? fs.readFileSync(stateFile, 'utf8') : '';
  const from = (state.match(/^starter:\s*(\S+)/m) || [])[1] || 'unknown';

  const fresh = fs.mkdtempSync(path.join(os.tmpdir(), 'upgrade-'));
  try {
    ensureVendor(fresh); // exactly what `npm run new` would give a project today
    const changes = [];
    for (const top of ['engine', 'modules', 'vendor']) {
      const mine = new Set(list(path.join(deck, top))), now = list(path.join(fresh, top));
      for (const f of now) {
        const nb = fs.readFileSync(path.join(fresh, top, f));
        if (!mine.has(f)) { changes.push(`  new      ${top}/${f}`); continue; }
        const ob = fs.readFileSync(path.join(deck, top, f));
        if (!ob.equals(nb)) changes.push(`  changed  ${top}/${f}  (${/\.(js|css|md|txt)$/.test(f) ? diff(ob, nb) : `${ob.length} -> ${nb.length} bytes`})`);
      }
      for (const f of mine) if (!now.includes(f)) changes.push(`  only in the project  ${top}/${f}  (kept)`);
    }
    console.log(`\n  ${path.relative(ROOT, deck) || deck}: made with starter ${from}; this starter is ${VERSION}.`);
    if (!changes.some((c) => /^\s+(new|changed)/.test(c))) { console.log('  Its engine, modules, libraries and fonts are already current. Nothing to do.\n'); return; }
    console.log(changes.join('\n'));
    const log = fs.existsSync(path.join(ROOT, 'CHANGELOG.md')) ? fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8') : '';
    const sections = log.split(/^(?=## )/m).filter((s) => s.startsWith('## '));
    const upto = sections.findIndex((s) => s.startsWith(`## ${from}`) || s.startsWith(`## [${from}]`) || s.startsWith(`## v${from}`));
    const since = upto < 0 ? sections : sections.slice(0, upto);
    if (since.length) console.log('\n  What changed in the starter (CHANGELOG.md):\n\n' + since.join('').trim().split('\n').map((l) => '    ' + l).join('\n'));
    if (!apply) { console.log(`\n  Nothing was changed. To refresh this project's copies:  npm run upgrade ${name} -- --apply\n  Then run  npm run check ${name}  and look at the result.\n`); return; }

    const backup = path.join(deck, '_upgrade-backup', from);
    fs.mkdirSync(backup, { recursive: true });
    for (const top of ['engine', 'modules', 'vendor']) {
      const src = path.join(deck, top);
      if (!fs.existsSync(src)) continue;
      fs.cpSync(src, path.join(backup, top), { recursive: true });
      for (const f of list(path.join(fresh, top))) {
        fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true });
        fs.copyFileSync(path.join(fresh, top, f), path.join(src, f));
      }
    }
    if (!fs.existsSync(path.join(deck, 'engine'))) fs.cpSync(path.join(fresh, 'engine'), path.join(deck, 'engine'), { recursive: true });
    fs.writeFileSync(stateFile, /^starter:/m.test(state) ? state.replace(/^starter:.*$/m, `starter: ${VERSION}`) : state + `\nstarter: ${VERSION}\n`);
    console.log(`\n  Refreshed. The old copies are in ${path.relative(ROOT, backup) || backup}. STATE.md now says starter: ${VERSION}.\n  Next:  npm run check ${name}\n`);
  } finally { fs.rmSync(fresh, { recursive: true, force: true }); }
});
