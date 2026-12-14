// Browser helpers shared by check, shot, share and fonts. They talk to the page only through DECK.tools
// (where / goto / total, provided by the host in engine/) and DECK.state, so they work for any format.
const W = 1600, H = 900;

// Opens the page fresh (a unique query each time, so the browser really reloads) and waits for the engine and fonts.
function opener(page, url) {
  let n = 0;
  return async (query = '', hash = '') => {
    n++;
    await page.goto(url + 'index.html?' + (query ? query + '&' : '') + 'n=' + n + hash);
    await page.waitForFunction(() => window.__DECK_READY === true, null, { timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
  };
}

const where = (page) => page.evaluate(() => { const w = DECK.tools.where(); return `${w.scene}.${w.step}`; });

// Settled = the scene's timeline rests exactly on the label of the current build step, with no tween running, and the
// host isn't busy (the canvas's camera has landed).
const settle = (page) => page.waitForTimeout(60).then(() => page.waitForFunction(() => {
  if (DECK.tools.busy && DECK.tools.busy()) return false;
  const sc = DECK.current(), b = sc && window.DECK.state.get(sc);
  if (!b) return true;
  const k = DECK.tools.where().step;
  return Math.abs(b.tl.time() - b.tl.labels['s' + k]) < 0.002 && !(b.tw && b.tw.isActive());
}, null, { timeout: 20000 })).then(() => page.waitForTimeout(450));

// Jump to scene h, step k (a fresh load of the step before, then one real press, so the step plays as it would live).
async function goto(page, open, h, k) {
  if (k === 0) { await open('noauto', `#/${h - 1}`); return; }
  await open('noauto', k === 1 ? `#/${h - 1}` : `#/${h - 1}/0/${k - 2}`);
  await settle(page);
  await page.keyboard.press('ArrowRight');
}

module.exports = { W, H, opener, where, settle, goto };
