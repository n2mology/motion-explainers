// npm run lint [name]  ->  reads a project's own HTML, CSS and scene files (not vendor/ or engine/) without a browser.
//   Errors stop the talk or break a promise of the engine; warnings are usually mistakes. Each rule comes from a real
//   failure in an earlier deck. Exits with code 1 on any error.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ROOT, MODULES, resolveDeck, main, readArgs } = require('./lib/deck.cjs');

const SKIP = new Set(['vendor', 'engine', 'modules', 'node_modules', '_check', '_shots', '_share', '_upgrade-backup', '_compare', '_refs']);
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? (SKIP.has(d.name) || d.name.startsWith('.') ? [] : files(path.join(dir, d.name))) : [path.join(dir, d.name)]);

// [level, test(line, fullText), message]. Tested per line of every scene script (js/ and inline <script>).
const JS_RULES = [
  ['error', (l) => /\bclassName\s*:/.test(l) && /gsap|\.(to|from|fromTo|set)\(/.test(l),
    'GSAP cannot set className on SVG elements (the deck never gets ready). Use attr: { class: ... }.'],
  ['warn', (l) => /\.seek\(\s*[^,()]+(\([^()]*\))?\s*\)/.test(l),
    'seek(t) skips onUpdate callbacks, so text typed or counted by a tween stays blank when a scene is entered later. Use seek(t, false).'],
  ['warn', (l) => /\b(setTimeout|setInterval)\s*\(/.test(l),
    'A timer keeps running after the scene is left and ignores clicks. Put the delay on the timeline, or use DECK.clock(scene).'],
  ['warn', (l) => /repeat\s*:\s*-1/.test(l) && /\b(opacity|autoAlpha)\s*:/.test(l),
    'An endless loop that tweens opacity captures the hidden state of an element a build reveals later, so it pulses invisibly. Loop a transform, strokeOpacity or r instead.'],
  ['warn', (l) => /\/\/.*;\s*[\w$.]+\s*(=|\()/.test(l) && l.length > 160,
    'A // comment on a long line may have swallowed the code after it. Use /* ... */ inside lines.'],
  ['warn', (l) => /Reveal\.slide\(\s*[^,()]+,\s*-1\s*\)/.test(l),
    'Reveal.slide(h, -1) sets the vertical index, not the step. Use Reveal.slide(h, 0, -1), or DECK.tools.goto(scene, step).'],
  ['warn', (l) => /\.(getTotalLength|getPointAtLength)\s*\(/.test(l),
    'Some Chrome versions throw when measuring a shape on a hidden slide, and the deck never gets ready. Use DECK.strokeLength(el) and DECK.pointAt(el, len).'],
];

main(async () => {
  const deck = resolveDeck(readArgs({ usage: 'npm run lint [name]' }).words[0]);
  const errors = [], warns = [];
  const at = (f, n) => `${path.relative(deck, f)}:${n}`;
  const lintJs = (file, src, offset = 0) => {
    try { new vm.Script(src, { filename: file }); } catch (e) {
      const line = (e.stack.match(/:(\d+)\n/) || [])[1];
      errors.push(`${at(file, offset + (+line || 1))}  syntax error: ${e.message}`); return;
    }
    // The starter's own modules are plain multi-line code: a long line hides a stray // comment from a reader.
    if (file.startsWith(MODULES + path.sep)) src.split('\n').forEach((l, i) => {
      if (l.length > 140) errors.push(`${at(file, offset + i + 1)}  module code keeps lines under 140 characters (this one has ${l.length}).`);
    });
    src.split('\n').forEach((l, i) => JS_RULES.forEach(([lvl, test, msg]) => { if (test(l, src)) (lvl === 'error' ? errors : warns).push(`${at(file, offset + i + 1)}  ${msg}`); }));
  };
  for (const f of files(deck)) {
    const ext = path.extname(f).toLowerCase(), txt = () => fs.readFileSync(f, 'utf8');
    if (ext === '.js' || ext === '.mjs') lintJs(f, txt());
    if (ext === '.html') {
      const html = txt();
      for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="(?:module|application\/json)")[^>]*>([\s\S]*?)<\/script>/g))
        lintJs(f, m[1], html.slice(0, m.index).split('\n').length - 1);
      html.split('\n').forEach((l, i) => {
        if (/<(script|link|img|source|video|audio|iframe|image)\b[^>]*\b(src|href)=["']?(https?:)?\/\//i.test(l) && !/<a\b/i.test(l))
          errors.push(`${at(f, i + 1)}  loads a file from the internet; the talk must run offline. Save the file into the project.`);
      });
    }
    if (ext === '.css') txt().split('\n').forEach((l, i) => {
      if (/url\(\s*["']?(https?:)?\/\//i.test(l)) errors.push(`${at(f, i + 1)}  loads a file from the internet (fonts too); the talk must run offline.`);
      const m = l.match(/font(?:-size)?\s*:[^;]*?\b(\d+(?:\.\d+)?)px/);
      if (m && +m[1] < 22) warns.push(`${at(f, i + 1)}  ${m[1]}px text; nothing on the stage should be under 22px (the check measures it as drawn).`);
    });
  }
  const name = path.relative(ROOT, deck) || deck;
  warns.forEach((w) => console.log('  warn:  ' + w));
  errors.forEach((e) => console.log('  ERROR: ' + e));
  console.log(`\n  lint ${name}: ${errors.length} errors, ${warns.length} warnings\n`);
  if (errors.length) process.exitCode = 1;
});
