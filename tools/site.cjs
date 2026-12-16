// npm run site  ->  builds site/ for GitHub Pages (generated, not tracked; .github/workflows/site.yml runs it on push):
//   index.html   the gallery: one card per line of showcase/INDEX.md, with the format from that line and the title,
//                description and still from the showcase's index.html: <title>, <meta name="description"> (else the line's
//                "What it shows") and <meta name="still" content="<scene>:<step>"> (else 1:0, the arrival). A card opens the
//                showcase's single-file export, and links to its source folder when the repo's address is known.
//   start.md     START.md as plain Markdown at a stable address, so a person can tell any agent
//                "read <site>/start.md and help me make an explainer about X".
//   recipe.html  recipe/motion-explainer.md as a page.
// Each showcase is exported fresh with `npm run share`, which tests the file offline before it is used.
// The repo's address comes from GitHub Actions (GITHUB_SERVER_URL, GITHUB_REPOSITORY) or from the git remote `origin`.
const fs = require('fs');
const path = require('path');
const { spawnSync, execFileSync } = require('child_process');
const { ROOT, FONTS, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch } = require('./lib/browser.cjs');
const { W, H, opener, where, settle, goto } = require('./lib/walk.cjs');

const SITE = path.join(ROOT, 'site');
const SHOWCASE = path.join(ROOT, 'showcase');
const SITE_FONTS = ['inter', 'source-serif-4', 'jetbrains-mono'];
// How to move through a showcase, by the first word of its format in showcase/INDEX.md. A format without a line here
// (a new one) gets no instruction rather than a wrong one: add its line when the format is added.
const HOW = {
  deck: 'Press the right arrow or click to build each step. S opens the speaker notes, with the sources.',
  canvas: 'Click or press the right arrow to build each step; the camera moves on by itself. Drag to look around, Esc for the whole map.',
  guide: 'Scroll, or press the arrow keys, to move through it. The sources are on the page, under each stop.',
};
const howTo = (sc) => HOW[sc.format.split(/[\s,]/)[0].toLowerCase()];
const friendly = (msg) => Object.assign(new Error(msg), { friendly: true });
const unesc = (s) => s.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The showcase table: | [name](name/) | format | what it shows | modules |
function showcases() {
  const rows = fs.readFileSync(path.join(SHOWCASE, 'INDEX.md'), 'utf8').split('\n')
    .map((l) => l.match(/^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|([^|]*)\|([^|]*)\|/)).filter(Boolean);
  if (!rows.length) throw friendly('showcase/INDEX.md has no showcase rows, so the gallery would be empty.');
  return rows.map(([, name, href, format, what0]) => {
    const dir = path.join(SHOWCASE, href.replace(/\/$/, ''));
    const html = path.join(dir, 'index.html');
    if (!fs.existsSync(html)) throw friendly(`showcase/INDEX.md lists ${name}, but ${path.relative(ROOT, html)} doesn't exist.`);
    const page = fs.readFileSync(html, 'utf8');
    const title = (page.match(/<title>([^<]*)<\/title>/i) || [, name])[1].trim();
    const still = (page.match(/<meta\s+name="still"\s+content="(\d+):(\d+)"/i) || [, '1', '0']).slice(1, 3).map(Number);
    const described = (page.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1];
    const what = described ? unesc(described).trim() : what0.trim().replace(/^./, (c) => c.toUpperCase());
    return { name, slug: path.basename(dir), dir, title, format: format.trim(), what, still };
  });
}

// The repo's GitHub address, or null when there is no way to know it (then the source links are left out).
function repoUrl() {
  const { GITHUB_SERVER_URL: server, GITHUB_REPOSITORY: repo } = process.env;
  if (server && repo) return `${server}/${repo}`;
  try {
    const origin = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString().trim();
    const m = origin.match(/^(?:https:\/\/|git@)([^/:]+)[/:](.+?)(?:\.git)?$/);
    return m ? `https://${m[1]}/${m[2]}` : null;
  } catch { return null; }
}
const branch = () => process.env.GITHUB_REF_NAME || 'main';

// Exports the showcase with the share tool (in its own process, as `npm run share` would) and returns the file it wrote.
function share(sc) {
  console.log(`\n${sc.name}: exporting (npm run share showcase/${sc.slug})`);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'share.cjs'), sc.dir], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) throw friendly(`The export of ${sc.name} failed (above), so the site wasn't built.`);
  const out = path.join(sc.dir, '_share');
  const files = fs.readdirSync(out).filter((f) => f.endsWith('.html'))
    .map((f) => path.join(out, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  if (!files.length) throw friendly(`The export of ${sc.name} wrote no file in ${path.relative(ROOT, out)}.`);
  return files[0];
}

// The card's still: the showcase at its named moment, drawn at half size (800 × 450 is sharp at the card's width).
async function still(browser, sc, file) {
  ensureVendor(sc.dir);
  const { server, url } = await serve(sc.dir, 8190);
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 0.5 });
  try {
    const [h, k] = sc.still;
    await goto(page, opener(page, url), h, k);
    const at = await where(page);
    if (at !== `${h}.${k}`) throw friendly(`${sc.name}: its still is ${h}:${k}, but there is no such step (the page went to ${at}).`);
    await settle(page);
    await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
  } finally { await page.close(); server.close(); }
}

// Enough Markdown for the recipe: headings, paragraphs, lists, quotes, code blocks, links, bold, italics and code.
function inline(s) {
  const code = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${code.push(c) - 1}\u0000`);
  s = esc(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(code[i])}</code>`);
}
function markdown(md) {
  const out = [], lines = md.replace(/\r/g, '').split('\n');
  let para = [], list = null;
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    para = []; list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m;
    if (/^```/.test(l)) {
      flush();
      const body = [];
      while (++i < lines.length && !/^```/.test(lines[i])) body.push(lines[i]);
      out.push(`<pre><code>${esc(body.join('\n'))}</code></pre>`);
    } else if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
      flush();
      const id = m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h${m[1].length} id="${id}">${inline(m[2])}</h${m[1].length}>`);
    } else if ((m = l.match(/^\s*([-*]|\d+[.)])\s+(.*)$/))) {
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      if (para.length || (list && list.tag !== tag)) flush();
      list = list || { tag, items: [] };
      list.items.push(m[2]);
    } else if ((m = l.match(/^>\s?(.*)$/))) { flush(); out.push(`<blockquote><p>${inline(m[1])}</p></blockquote>`); }
    else if (!l.trim()) flush();
    else if (list && /^\s+\S/.test(l)) list.items[list.items.length - 1] += ' ' + l.trim();
    else { if (list) flush(); para.push(l.trim()); }
  }
  flush();
  return out.join('\n');
}

const CSS = `
@font-face { font-family: 'Inter'; font-weight: 100 900; font-display: swap; src: url(fonts/inter/inter.woff2) format('woff2'); }
@font-face { font-family: 'Source Serif 4'; font-weight: 200 900; font-display: swap;
  src: url(fonts/source-serif-4/source-serif-4.woff2) format('woff2'); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 100 800; font-display: swap;
  src: url(fonts/jetbrains-mono/jetbrains-mono.woff2) format('woff2'); }
:root { --ink: #1d2126; --soft: #5a616b; --line: #dfe2e6; --paper: #fbfaf7; --card: #fff; --accent: #2f6f5e; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 18px/1.6 Inter, system-ui, sans-serif; }
main { max-width: 1120px; margin: 0 auto; padding: 56px 28px 72px; }
.prose { max-width: 760px; }
h1, h2, h3 { font-family: 'Source Serif 4', Georgia, serif; line-height: 1.2; font-weight: 600; }
h1 { font-size: 44px; margin: 0 0 12px; }
h2 { font-size: 28px; margin: 48px 0 12px; }
h3 { font-size: 21px; margin: 32px 0 8px; }
a { color: var(--accent); }
code { font: 0.88em 'JetBrains Mono', ui-monospace, monospace; background: #eef0ec; padding: 1px 5px; border-radius: 4px; }
pre code { display: block; padding: 14px 16px; overflow-x: auto; }
blockquote { margin: 16px 0; padding: 4px 20px; border-left: 4px solid var(--accent); background: #f1f4f1; }
.need { font-weight: 600; }
.lede { font-size: 21px; color: var(--soft); max-width: 760px; }
nav { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 16px; margin-bottom: 40px; }
nav a { text-decoration: none; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 28px; margin-top: 20px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; overflow: hidden;
  display: flex; flex-direction: column; }
.card img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-bottom: 1px solid var(--line); }
.card div { padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
.card h3 { margin: 0; font-size: 21px; }
.card h3 a { color: var(--ink); text-decoration: none; }
.card .format { font-size: 14px; letter-spacing: 0.04em; text-transform: uppercase; color: var(--soft); }
.card p { margin: 0; font-size: 16px; color: var(--soft); }
.card p.how { color: var(--ink); }
.card .links { display: flex; gap: 18px; font-size: 16px; margin-top: auto; padding-top: 8px; }
footer { margin-top: 64px; padding-top: 20px; border-top: 1px solid var(--line); font-size: 15px; color: var(--soft); }
`;

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="favicon.ico">
<title>${esc(title)}</title>
<style>${CSS}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

function nav(repo) {
  return `<nav><a href="./">Gallery</a><a href="start.md">Start page</a><a href="recipe.html">The recipe</a>${
    repo ? `<a href="${esc(repo)}">Source</a>` : ''}</nav>`;
}

function footer() {
  return `<footer>The code is MIT-licensed; the showcases' text and drawings are CC BY 4.0. Each showcase file carries its
libraries with their own licences. Its sources are in the file (a deck's speaker notes, a guide's pages) and in its SOURCES.md.</footer>`;
}

function gallery(cards, repo) {
  const sentence = 'Read <span class="url">start.md</span> and help me make an explainer about <em>your topic</em>.';
  return page('Motion Explainers', `${nav(repo)}
<h1>Motion Explainers</h1>
<p class="need">You need a coding agent that can edit files and open a browser, for example Claude Code or Codex.
A chat window alone can't build or test it.</p>
<p class="lede">Make explainers that move: talks, canvases and scrolling guides where each click builds the next piece of an
idea, and the motion shows how the subject works. They run in your web browser, work offline, and travel as a single HTML file.</p>
<h2>Start</h2>
<p>Give your agent this sentence:</p>
<blockquote><p>${sentence}</p></blockquote>
<p>It gets the starter into a folder you choose and works with you one approved step at a time. The
<a href="recipe.html">recipe</a> is the method it follows.</p>
<h2>Showcase</h2>
<p>Each one is a single file that opens in your browser and works offline.</p>
<div class="grid">
${cards.map((c) => `<article class="card">
<a href="showcase/${c.slug}.html"><img src="img/${c.slug}.jpg" alt="A still from ${esc(c.title)}" loading="lazy"></a>
<div><span class="format">${esc(c.format)}</span>
<h3><a href="showcase/${c.slug}.html">${esc(c.title)}</a></h3>
<p>${esc(c.what)}</p>${howTo(c) ? `\n<p class="how">${howTo(c)}</p>` : ''}
<span class="links"><a href="showcase/${c.slug}.html">Open</a>${
    repo ? `<a href="${esc(repo)}/tree/${esc(branch())}/showcase/${esc(c.slug)}">Source folder</a>` : ''}</span></div>
</article>`).join('\n')}
</div>
${footer()}
<script>/* The start sentence names this site's own address, wherever it is served. */
document.querySelectorAll('.url').forEach((el) => { el.textContent = new URL('start.md', location.href).href; });</script>`);
}

main(async () => {
  readArgs({ usage: 'npm run site', max: 0 });
  const list = showcases();
  const repo = repoUrl();
  fs.rmSync(SITE, { recursive: true, force: true });
  for (const d of ['showcase', 'img', 'fonts']) fs.mkdirSync(path.join(SITE, d), { recursive: true });

  // The site's pages show its own tab icon (docs/favicon.ico). The showcases keep theirs (none), so a project copied from
  // one doesn't carry the site's icon; only the site's copy of each exported file points at it.
  fs.copyFileSync(path.join(ROOT, 'docs', 'favicon.ico'), path.join(SITE, 'favicon.ico'));
  const ICON = '<link rel="icon" href="../favicon.ico">';
  for (const sc of list) {
    const html = fs.readFileSync(share(sc), 'utf8');
    const out = /<link rel="icon"[^>]*>/i.test(html) ? html.replace(/<link rel="icon"[^>]*>/i, ICON) : html.replace(/<head>/i, '<head>\n' + ICON);
    fs.writeFileSync(path.join(SITE, 'showcase', sc.slug + '.html'), out);
  }

  console.log('\nStills');
  const browser = await launch();
  try {
    for (const sc of list) {
      await still(browser, sc, path.join(SITE, 'img', sc.slug + '.jpg'));
      console.log(`  ${sc.name}: ${sc.still.join(':')}`);
    }
  } finally { await browser.close(); }

  for (const f of SITE_FONTS) fs.cpSync(path.join(FONTS, f), path.join(SITE, 'fonts', f), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'START.md'), path.join(SITE, 'start.md'));
  const recipe = fs.readFileSync(path.join(ROOT, 'recipe', 'motion-explainer.md'), 'utf8');
  const recipeTitle = (recipe.match(/^#\s+(.*)$/m) || [, 'The recipe'])[1];
  const article = `${nav(repo)}<article class="prose">\n${markdown(recipe)}\n</article>\n${footer()}`;
  fs.writeFileSync(path.join(SITE, 'recipe.html'), page(recipeTitle, article));
  fs.writeFileSync(path.join(SITE, 'index.html'), gallery(list, repo));

  const mb = (fs.readdirSync(path.join(SITE, 'showcase')).reduce((n, f) => n + fs.statSync(path.join(SITE, 'showcase', f)).size, 0) / 1e6);
  console.log(`\nWrote ${path.relative(ROOT, SITE)}/: ${list.length} showcases (${mb.toFixed(1)} MB), start.md, recipe.html.`);
  if (!repo) console.log('No repo address (no GitHub Actions variables and no git remote "origin"), so the cards have no source links.');
  console.log('Look at it: open site/index.html in your browser.');
});
