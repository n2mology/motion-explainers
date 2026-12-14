// Runs after `npm install`: copies the engine, the modules, Reveal.js, GSAP and three.js into each template so it also
// opens straight from disk, and gives the module demos (modules/*/demo.html) their libraries.
const fs = require('fs');
const path = require('path');
const { TEMPLATES, ensureVendor, ensureDemoVendor } = require('./lib/deck.cjs');
for (const t of fs.readdirSync(TEMPLATES)) {
  const dir = path.join(TEMPLATES, t);
  if (!fs.existsSync(path.join(dir, 'index.html'))) continue;
  try { ensureVendor(dir); } catch (e) { console.warn('setup: ' + e.message); }
}
try { ensureDemoVendor(); } catch (e) { console.warn('setup: ' + e.message); }
