// Shared helpers: find a project folder, copy the engine and runtime libraries into it, serve it.
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');

const ROOT = path.resolve(__dirname, '..', '..');
const TEMPLATES = path.join(ROOT, 'templates');
const DEMO = path.join(TEMPLATES, 'deck'); // the deck template is also the demo
const PROJECTS = path.join(ROOT, 'projects');
const ENGINE = path.join(ROOT, 'engine');
const FONTS = path.join(ROOT, 'fonts');
const MODULES = path.join(ROOT, 'modules');
const VERSION = require(path.join(ROOT, 'package.json')).version;

// "my-talk" -> projects/my-talk, "demo" -> templates/deck/, a path -> that path,
// nothing -> the newest project in projects/, else the demo.
function resolveDeck(arg) {
  if (!arg) {
    const own = fs.existsSync(PROJECTS) ? fs.readdirSync(PROJECTS, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(PROJECTS, d.name, 'index.html')))
      .map((d) => path.join(PROJECTS, d.name))
      .sort((a, b) => fs.statSync(path.join(b, 'index.html')).mtimeMs - fs.statSync(path.join(a, 'index.html')).mtimeMs) : [];
    return own[0] || DEMO;
  }
  if (arg === 'demo') return DEMO;
  // A project made with `npm run new <name> -- --dir <folder>` leaves projects/<name>.path, so it is found by name too.
  const pointer = path.join(PROJECTS, `${arg}.path`);
  const elsewhere = /^[a-z0-9][a-z0-9-]*$/.test(arg) && fs.existsSync(pointer) ? [fs.readFileSync(pointer, 'utf8').trim()] : [];
  for (const p of [path.join(PROJECTS, arg), ...elsewhere, path.resolve(arg)]) if (fs.existsSync(path.join(p, 'index.html'))) return p;
  throw Object.assign(new Error(`No project called "${arg}". Projects live in projects/<name>/ (make one with: npm run new ${arg}).`), { friendly: true });
}

// The templates and the showcases in this repo always get the current engine and modules; a user's project keeps its copy.
const SHOWCASE = path.join(ROOT, 'showcase');
const isLive = (dir) => [TEMPLATES, SHOWCASE].some((d) => path.resolve(dir).startsWith(d + path.sep));

// Reveal.js, GSAP and three.js are copied from node_modules into <project>/vendor/, so every project folder works offline on its own.
const VENDOR = [
  ['reveal.js/dist/reveal.js', 'reveal/reveal.js'], ['reveal.js/dist/reveal.css', 'reveal/reveal.css'],
  ['reveal.js/dist/reset.css', 'reveal/reset.css'], ['reveal.js/plugin/notes/notes.js', 'reveal/plugin/notes/notes.js'],
  ['reveal.js/LICENSE', 'reveal/LICENSE'], ['gsap/dist/gsap.min.js', 'gsap/gsap.min.js'],
  ['gsap/dist/ScrollTrigger.min.js', 'gsap/ScrollTrigger.min.js'], // the guide's scroll host; same package and licence as GSAP
  ['three/build/three.cjs', 'three/three.js', 'three'], ['three/LICENSE', 'three/LICENSE'],
];
// three.js ships its plain-script build as CommonJS; wrapped, it sets window.THREE and works from file://.
const WRAP = {
  three: (code) => '/* three.js (MIT, npm package three, build/three.cjs) wrapped to set window.THREE for file:// use. */\n' +
    '(function () { var exports = {};\n' + code + '\nwindow.THREE = exports; })();\n',
};
function ensureVendor(deckDir) {
  for (const [from, to, wrap] of VENDOR) {
    const src = path.join(ROOT, 'node_modules', from), dst = path.join(deckDir, 'vendor', to);
    if (fs.existsSync(dst)) continue;
    if (!fs.existsSync(src)) throw Object.assign(new Error('Libraries missing: run  npm install  in the starter folder first.'), { friendly: true });
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (wrap) fs.writeFileSync(dst, WRAP[wrap](fs.readFileSync(src, 'utf8')));
    else fs.copyFileSync(src, dst);
  }
  // The starter's OFL fonts (fonts/, tracked in the repo) go to vendor/fonts/ the same way.
  fs.cpSync(FONTS, path.join(deckDir, 'vendor', 'fonts'), { recursive: true, force: false, errorOnExist: false,
    filter: (src) => !src.endsWith('.md') });
  ensureEngine(deckDir);
  ensureModules(deckDir);
}

// Modules (modules/<name>/, listed in modules/INDEX.md) are copied into <project>/modules/<name>/ the same way: a
// project keeps the copy it has, and gains a module the starter added later. The whole folder goes across except
// demo.html, which runs from the starter folder.
function ensureModules(deckDir) {
  const live = isLive(deckDir);
  if (!fs.existsSync(MODULES)) return;
  for (const d of fs.readdirSync(MODULES, { withFileTypes: true })) {
    if (!d.isDirectory() || d.name.startsWith('_') || !fs.existsSync(path.join(MODULES, d.name, 'module.js'))) continue;
    const dir = path.join(deckDir, 'modules', d.name);
    if (fs.existsSync(dir) && !live) continue;
    fs.cpSync(path.join(MODULES, d.name), dir, { recursive: true, force: true, filter: (src) => !/demo\.html$/.test(src) });
  }
}

// Each module's demo.html (and the gallery, modules/index.html) loads GSAP, three.js and the fonts from modules/_demo/vendor/.
function ensureDemoVendor() {
  const dir = path.join(MODULES, '_demo');
  if (!fs.existsSync(dir)) return;
  for (const [from, to, wrap] of VENDOR.filter(([f]) => /^(gsap|three)\//.test(f))) {
    const src = path.join(ROOT, 'node_modules', from), dst = path.join(dir, 'vendor', to);
    if (fs.existsSync(dst) || !fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (wrap) fs.writeFileSync(dst, WRAP[wrap](fs.readFileSync(src, 'utf8')));
    else fs.copyFileSync(src, dst);
  }
  fs.cpSync(FONTS, path.join(dir, 'vendor', 'fonts'), { recursive: true, force: false, errorOnExist: false,
    filter: (src) => !src.endsWith('.md') });
}

// The engine is copied into <project>/engine/. A project keeps the copy it was made with (its STATE.md records the
// starter version), so updating the starter never changes it. The templates and showcases always get the current engine.
function ensureEngine(deckDir) {
  const live = isLive(deckDir);
  for (const f of fs.readdirSync(ENGINE).filter((n) => n.endsWith('.js'))) {
    const src = path.join(ENGINE, f), dst = path.join(deckDir, 'engine', f);
    if (fs.existsSync(dst) && !(live && !fs.readFileSync(src).equals(fs.readFileSync(dst)))) continue;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

// A port counts as taken if anything answers on it (on Windows a second server can bind a busy port without an error).
const busy = (port) => new Promise((ok) => { const c = net.connect({ port, host: '127.0.0.1' }); c.once('connect', () => { c.destroy(); ok(true); }); c.once('error', () => ok(false)); });

async function serve(deckDir, basePort = 8040) {
  const root = path.resolve(deckDir);
  const server = http.createServer((req, res) => {
    try {
      let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (rel.endsWith('/')) rel += 'index.html';
      const file = path.normalize(path.join(root, rel));
      if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; } // not even a sibling folder
      const body = fs.readFileSync(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(body);
    } catch { res.writeHead(404).end('not found'); }
  });
  for (let port = basePort; port < basePort + 40; port++) {
    if (await busy(port)) continue;
    const ok = await new Promise((done) => { server.once('error', () => done(false)); server.listen(port, '127.0.0.1', () => done(true)); });
    if (ok) return { server, url: `http://127.0.0.1:${port}/` };
  }
  throw new Error('No free port between ' + basePort + ' and ' + (basePort + 39));
}

// Run a CLI body and turn friendly errors into a plain message instead of a stack trace.
function main(fn) {
  fn().catch((e) => { console.error('\n' + (e.friendly ? e.message : e.stack || e) + '\n'); process.exit(1); });
}

// Read a tool's arguments: up to `max` words, `values` flags that take the next word, `flags` that stand alone.
// npm keeps --flags for itself unless a `--` comes first (npm run new my-talk -- --format guide). Then the tool sees
// only the flag's value as an extra word, or nothing; npm leaves some flags in the environment (npm_config_<flag>).
// Both, and an unknown flag, stop the tool with its usage instead of letting it run without the option.
function readArgs({ usage, max = 1, values = [], flags = [] }) {
  const all = process.argv.slice(2), words = [], opt = {};
  const stop = (why) => {
    const hint = '(npm keeps --flags for itself unless a -- comes before them, as shown.)';
    throw Object.assign(new Error(`${why}\n  Use:  ${usage}\n  ${hint}`), { friendly: true });
  };
  const envName = (f) => 'npm_config_' + f.slice(2).replace(/^no-/, '').replace(/-/g, '_');
  const lost = [...values, ...flags].filter((f) => process.env[envName(f)] !== undefined);
  if (lost.length) stop(`npm took ${lost.join(' and ')} for itself, so this tool never saw ${lost.length > 1 ? 'them' : 'it'}.`);
  for (let i = 0; i < all.length; i++) {
    const [a, inline] = all[i].startsWith('--') ? all[i].split(/=(.*)/s) : [all[i]];
    if (values.includes(a)) {
      const v = inline !== undefined ? inline : all[++i];
      if (v === undefined || v.startsWith('--')) stop(`${a} needs a value.`);
      opt[a.slice(2)] = v;
    } else if (flags.includes(a) && inline === undefined) opt[a.slice(2)] = true;
    else if (a.startsWith('--')) stop(`${all[i]} isn't an option of this tool.`);
    else words.push(a);
  }
  if (words.length > max) stop(`Unexpected word "${words[max]}".`);
  return { words, opt };
}

module.exports = { ROOT, TEMPLATES, DEMO, PROJECTS, ENGINE, FONTS, MODULES, VERSION, resolveDeck, ensureVendor, ensureEngine, ensureModules, ensureDemoVendor, serve, main, readArgs };
