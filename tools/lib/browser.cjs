// Finds a Chromium-family browser on Windows, macOS or Linux and launches it headless.
// Order: $CHROME_PATH, installed Chrome / Edge / Chromium / Brave, then Playwright's own Chromium
// (`npx playwright-core install chromium`).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function candidates() {
  const env = process.env;
  if (process.platform === 'win32') {
    const roots = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
    const rel = ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe',
      'Chromium\\Application\\chrome.exe', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'];
    return roots.flatMap((r) => rel.map((x) => path.join(r, x)));
  }
  if (process.platform === 'darwin') {
    const apps = ['Google Chrome.app/Contents/MacOS/Google Chrome', 'Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      'Chromium.app/Contents/MacOS/Chromium', 'Brave Browser.app/Contents/MacOS/Brave Browser'];
    return ['/Applications', path.join(env.HOME || '', 'Applications')].flatMap((r) => apps.map((a) => path.join(r, a)));
  }
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable', 'brave-browser'];
  const found = [];
  for (const n of names) {
    try { found.push(execFileSync('which', [n], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()); } catch { /* not installed */ }
  }
  return found;
}

// WSL (Linux inside Windows): the tools run as Linux programs and can't drive a Windows browser (chrome.exe under
// /mnt/c starts, then Playwright loses it at once), so a WSL user needs a Linux browser: Playwright's own is simplest.
// Opening a talk for the person to look at still uses their Windows browser (lib/open.cjs).
function isWSL() {
  if (process.platform !== 'linux') return false;
  try { return /microsoft/i.test(fs.readFileSync('/proc/version', 'utf8')); } catch { return false; }
}

const WSL_HELP = [
  'This terminal is WSL (Linux inside Windows). The tools run as Linux programs here and can\'t drive a Windows',
  'browser such as Chrome or Edge under /mnt/c for their tests and pictures. Get a Linux one for them:',
  '  1. run:  npx playwright-core install chromium      (a private copy for these tools, about 900 MB on disk)',
  '  2. if it then fails to start for missing libraries:  sudo npx playwright-core install-deps chromium',
  '(Opening a talk to look at it is different: npm run dev and npm run open use your Windows browser.)',
];

function friendly(lines) { const err = new Error(lines.join('\n')); err.friendly = true; return err; }

function findBrowser() {
  const { chromium } = require('playwright-core');
  const wsl = isWSL();
  if (wsl && /\.exe$/i.test(process.env.CHROME_PATH || '')) {
    throw friendly([`CHROME_PATH points to a Windows browser (${process.env.CHROME_PATH}).`, ...WSL_HELP]);
  }
  const list = [process.env.CHROME_PATH, ...candidates()];
  try { list.push(chromium.executablePath()); } catch { /* Playwright has no browser of its own yet */ }
  const hit = list.find((p) => p && fs.existsSync(p));
  if (hit) return hit;
  if (wsl) throw friendly(['No Linux Chrome, Edge or Chromium browser was found.', ...WSL_HELP]);
  throw friendly([
    'No Chrome, Edge or Chromium browser was found.',
    'Fix it one of these ways:',
    '  1. Install Google Chrome or Microsoft Edge, or',
    '  2. run:  npx playwright-core install chromium',
    '     (on Linux, if it then fails to start for missing libraries:  sudo npx playwright-core install-deps chromium)',
    '  3. or point to a browser:  CHROME_PATH=/path/to/chrome  (Windows: set CHROME_PATH=C:\\path\\to\\chrome.exe)',
  ]);
}

// Headless Chrome may draw WebGL in software (SwiftShader), depending on the machine and version. These flags ask for
// the graphics card, which is what a realism verdict needs; if it can't be used, Chrome falls back to software.
const GPU_ARGS = ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
  process.platform === 'win32' ? '--use-angle=d3d11' : process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=gl'];

// WSL: Linux Chrome reaches the Windows graphics card only through Mesa's d3d12 driver (WSLg's /dev/dxg); without it,
// the GPU flags land on llvmpipe, which is software. Chosen only for GPU shots, and only if the person hasn't set one.
function gpuEnv(extraArgs) {
  if (!extraArgs.includes('--enable-gpu') || !isWSL() || process.env.GALLIUM_DRIVER || !fs.existsSync('/dev/dxg')) return undefined;
  return { ...process.env, GALLIUM_DRIVER: 'd3d12' };
}

// A deck that draws 3D (it loads three.js, as modules/organic does) gets the GPU launch from every tool that opens it.
// In software (WSL's Linux Chrome, some headless machines) a 3D scene's first frame can take longer than the tools wait.
function deckArgs(deck, otherwise = []) {
  let html = '';
  try { html = fs.readFileSync(path.join(deck, 'index.html'), 'utf8'); } catch { return otherwise; }
  return /<script[^>]+src=["'][^"']*three[^"'\/]*\.js["']/i.test(html) ? GPU_ARGS : otherwise;
}

async function launch(extraArgs = []) {
  const { chromium } = require('playwright-core');
  const env = gpuEnv(extraArgs);
  return chromium.launch({ executablePath: findBrowser(), headless: true, args: extraArgs, ...(env ? { env } : {}) });
}

// The WebGL renderer a page gets, so a shot can say whether the graphics card or software drew it.
async function renderer(page) {
  return page.evaluate(() => {
    const g = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!g) return 'no WebGL';
    const e = g.getExtension('WEBGL_debug_renderer_info');
    return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
  });
}

module.exports = { findBrowser, launch, renderer, deckArgs, GPU_ARGS, isWSL };
