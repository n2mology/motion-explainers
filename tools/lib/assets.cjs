// The asset register: <project>/assets.json lists every picture, logo, video or sound the project holds, with where
// it came from and whether it may be shown. `npm run assets`, `npm run pdf` and `npm run share` all check it.
//
//   [ { "file": "img/bee.jpg",            path inside the project
//       "source": "https://...",          where it came from, or "original" for your own drawing or photo
//       "licence": "CC BY 4.0",           e.g. CC0, CC BY 4.0, public domain, own work, permission (say whose)
//       "credit": "Photo: A. Person",     required for CC BY licences; shown in SOURCES.md
//       "show": true,                     false = keep it in the folder, but never show or export it
//       "size": "640x480",                optional: the size it is drawn at on the 1600x900 stage
//       "onDark": "ok" } ]                optional: ok | needs-backing | invert (how its colours read on a dark slide)
const fs = require('fs');
const path = require('path');

const MEDIA = /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico|mp4|webm|mov|mp3|wav|ogg|m4a)$/i;
const SKIP = new Set(['vendor', 'engine', 'modules', 'node_modules', '_check', '_shots', '_share', '_upgrade-backup', '_compare', '_refs']);
const ON_DARK = ['ok', 'needs-backing', 'invert'];

const walk = (dir, root = dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? (SKIP.has(d.name) || d.name.startsWith('.') ? [] : walk(path.join(dir, d.name), root))
    : [path.relative(root, path.join(dir, d.name)).split(path.sep).join('/')]);

function readAssets(deck) {
  const errors = [], warns = [];
  const file = path.join(deck, 'assets.json');
  const all = walk(deck), media = all.filter((f) => MEDIA.test(f));
  let list = [];
  if (fs.existsSync(file)) {
    try { list = JSON.parse(fs.readFileSync(file, 'utf8')); if (!Array.isArray(list)) throw new Error('it must be a list [ ... ]'); }
    catch (e) { errors.push(`assets.json can't be read: ${e.message}`); return { list: [], errors, warns }; }
  }
  // Text that could reference a file: the project's own HTML, CSS and scripts.
  const code = all.filter((f) => /\.(html|css|js|mjs)$/i.test(f)).map((f) => fs.readFileSync(path.join(deck, f), 'utf8')).join('\n');
  const named = new Set();
  list.forEach((a, i) => {
    const id = a && a.file ? a.file : `entry ${i + 1}`;
    for (const k of ['file', 'source', 'licence']) if (!a || typeof a[k] !== 'string' || !a[k].trim()) errors.push(`${id}: "${k}" is missing`);
    if (!a || typeof a.show !== 'boolean') errors.push(`${id}: "show" must be true or false`);
    if (!a || !a.file) return;
    named.add(a.file);
    if (!fs.existsSync(path.join(deck, a.file))) errors.push(`${a.file}: listed but not in the project folder`);
    if (/^CC[ -]?BY/i.test(a.licence || '') && !a.credit) errors.push(`${a.file}: ${a.licence} needs a "credit" line`);
    if (a.onDark && !ON_DARK.includes(a.onDark)) errors.push(`${a.file}: "onDark" is one of ${ON_DARK.join(', ')}`);
    if (a.size && !/^\d+x\d+$/.test(a.size)) errors.push(`${a.file}: "size" looks like 640x480`);
    if (a.show === false && code.includes(path.posix.basename(a.file))) errors.push(`${a.file}: marked "show": false but the project uses it`);
  });
  media.filter((f) => !named.has(f)).forEach((f) => errors.push(`${f}: not in assets.json (every picture, logo and sound enters through it)`));
  return { list, errors, warns };
}

// Rewrites the "Pictures and media" part of SOURCES.md from the register; the rest of the file is left alone.
function writeSources(deck, list) {
  const file = path.join(deck, 'SOURCES.md'), A = '<!-- assets:start (written by npm run assets) -->', B = '<!-- assets:end -->';
  const rows = list.filter((a) => a.show).map((a) => `| ${a.file} | ${a.credit || ''} | ${a.licence} | ${/^https?:/.test(a.source) ? `<${a.source}>` : a.source} |`);
  const block = `${A}\n## Pictures and media\n\n| File | Credit | Licence | Source |\n|---|---|---|---|\n${rows.join('\n') || '| (none) | | | |'}\n${B}`;
  let txt = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '# Sources\n\n';
  txt = txt.includes(A) ? txt.replace(new RegExp(A.replace(/[()]/g, '\\$&') + '[\\s\\S]*?' + B), block) : txt.replace(/\s*$/, '\n\n') + block + '\n';
  fs.writeFileSync(file, txt);
  return file;
}

// For pdf and share: stop with the list of problems if the register isn't right.
function requireAssets(deck) {
  const { errors } = readAssets(deck);
  if (errors.length) throw Object.assign(new Error('The asset register (assets.json) has problems; fix them first (npm run assets shows them):\n  - ' + errors.join('\n  - ')), { friendly: true });
}

module.exports = { readAssets, writeSources, requireAssets, MEDIA };
