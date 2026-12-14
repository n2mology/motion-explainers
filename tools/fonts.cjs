// npm run fonts [name]  ->  lists the font Chrome actually drew for the text of every scene (fully built).
//   A family name that doesn't match a loaded font falls back silently, and a system font (Segoe UI, Comic Sans,
//   Helvetica) looks different or is missing on another computer. This fails when text is drawn with a fallback
//   instead of the first family its CSS names, or with a font installed on this computer rather than shipped with
//   the project (fonts/INDEX.md lists the ones the starter ships).
const path = require('path');
const { ROOT, resolveDeck, ensureVendor, serve, main, readArgs } = require('./lib/deck.cjs');
const { launch, deckArgs } = require('./lib/browser.cjs');
const { W, H, opener, settle } = require('./lib/walk.cjs');

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|emoji|math)$/i;

main(async () => {
  const deck = resolveDeck(readArgs({ usage: 'npm run fonts [name]' }).words[0]);
  ensureVendor(deck);
  const { server, url } = await serve(deck, 8150);
  const browser = await launch(deckArgs(deck));
  const use = new Map(), problems = new Set();
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const open = opener(page, url);
    const cdp = await page.context().newCDPSession(page);
    await open('noauto');
    const total = await page.evaluate(() => DECK.tools.total());
    for (let h = 1; h <= total; h++) {
      await open('noauto', `#/${h - 1}`);
      await page.evaluate(() => { const b = DECK.state.get(DECK.current()); DECK.tools.goto(DECK.tools.where().scene, b ? b.steps : 0); });
      await settle(page);
      // Mark every element that holds text, then ask Chrome which platform fonts drew it.
      const n = await page.evaluate(() => {
        document.querySelectorAll('[data-fontaudit]').forEach((e) => e.removeAttribute('data-fontaudit'));
        let i = 0;
        DECK.current().querySelectorAll('*').forEach((el) => {
          if (el.closest('aside.notes, .notes, .step-marker')) return;
          if ([...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) el.setAttribute('data-fontaudit', i++);
        });
        return i;
      });
      if (!n) continue;
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-fontaudit]' });
      const declared = await page.evaluate(() => {
        const firstOf = (ff) => ff.split(',')[0].trim().replace(/^["']|["']$/g, '');
        const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => firstOf(f.family).toLowerCase()));
        return [...document.querySelectorAll('[data-fontaudit]')].map((e) => {
          const ff = getComputedStyle(e).fontFamily;
          return [ff, [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim().slice(0, 30),
            // Chrome reports the fonts of child elements' text too (a <code> inside a paragraph), so their families count,
            [...e.querySelectorAll('*')].map((k) => firstOf(getComputedStyle(k).fontFamily)),
            // but only when the element's own first family loaded: else its own text fell back and a child can't excuse it.
            // Known gap: a loaded family that lacks a glyph, with a child naming the fallback family, is still excused.
            loaded.has(firstOf(ff).toLowerCase())];
        });
      });
      for (let i = 0; i < nodeIds.length; i++) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: nodeIds[i] });
        const [family, sample, kids, ownLoaded] = declared[i];
        const same = (name, want) => name.toLowerCase().replace(/\s+/g, '') === want.toLowerCase().replace(/\s+/g, '') ||
          name.toLowerCase().startsWith(want.toLowerCase());
        const first = family.split(',')[0].trim().replace(/^["']|["']$/g, '');
        for (const f of fonts) {
          const shown = new RegExp('^' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( (thin|extra ?light|ultra ?light|light|regular|book|medium|semi ?bold|demi ?bold|bold|extra ?bold|ultra ?bold|black|heavy))?( italic)?$', 'i').test(f.familyName) ? first : f.familyName; /* a variable font reports its default instance ("Nunito ExtraLight"); name the family */
          const key = `${family}  ->  ${shown}${f.isCustomFont ? '' : ' (installed on this computer)'}`;
          use.set(key, (use.get(key) || 0) + f.glyphCount);
          const fellBack = !GENERIC.test(first) && !same(f.familyName, first) && !(ownLoaded && kids.some((k) => same(f.familyName, k)));
          if (fellBack && f.glyphCount > 0) problems.add(`scene ${h}: "${sample}" asks for ${first} but is drawn in ${f.familyName}`);
          else if (!f.isCustomFont && !GENERIC.test(first)) problems.add(`scene ${h}: "${sample}" uses ${f.familyName}, a font installed on this computer, not one shipped with the project`);
        }
      }
    }
  } finally { await browser.close(); server.close(); }
  console.log(`\n  ${path.relative(ROOT, deck) || deck}: fonts as drawn (CSS family list -> font used, glyphs)`);
  [...use].sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`    ${String(v).padStart(6)}  ${k}`));
  if (problems.size) { console.log('\n  FAILED:'); [...problems].forEach((p) => console.log('   - ' + p)); process.exitCode = 1; }
  else console.log('\n  PASS: every piece of text is drawn in the font its CSS asks for, from a file the project ships.\n');
});
