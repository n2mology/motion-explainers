// Opens an address or a file in the person's own browser (a PDF in their PDF viewer), and says whether it worked, so a
// tool can tell the person instead of leaving them to guess.
// WSL (Linux inside Windows): the browser runs on the Windows side. A 127.0.0.1 address reaches Linux from there (WSL2
// forwards it); a file is handed over as its Windows path (\\wsl.localhost\<distro>\...), which a Windows browser can
// open and a /home/... path is not. Windows starts it through PowerShell's Start-Process, with the target passed in an
// environment variable: cmd.exe's `start` mangles quotes and splits addresses at "&" when called from Linux.
// PowerShell is found on PATH, or by its full path under WSL's drive mount root, for shells whose PATH leaves Windows out.
const fs = require('fs');
const path = require('path');
const { execFile, execFileSync, exec } = require('child_process');
const { isWSL } = require('./browser.cjs');

// Runs a command; resolves to null when it worked, else a short account of what went wrong.
const run = (cmd, args, opts = {}, label = `${path.basename(cmd)} ${args[0]}`) => new Promise((done) =>
  execFile(cmd, args, { timeout: 20000, ...opts }, (err, out, errOut) => done(!err ? null
    : `${label}: ${err.code === 'ENOENT' ? 'not found' : (String(errOut).trim() || err.message).split(/\r?\n/)[0]}`)));

// WSL mounts Windows drives under /mnt/ unless /etc/wsl.conf sets [automount] root.
function powershellPaths() {
  let root = '/mnt/';
  try { const m = fs.readFileSync('/etc/wsl.conf', 'utf8').match(/^\s*root\s*=\s*(\S+)/m); if (m) root = m[1].replace(/\/?$/, '/'); } catch {}
  return ['powershell.exe', path.posix.join(root, 'c', 'Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')];
}

// The Windows path of a Linux file, or null if this isn't WSL or the path can't be worked out.
function windowsPath(file) {
  if (!isWSL()) return null;
  const abs = path.resolve(file);
  if (/^\/mnt\/[a-z]\//.test(abs)) return `${abs[5].toUpperCase()}:\\${abs.slice(7).replace(/\//g, '\\')}`;
  try { return execFileSync('wslpath', ['-w', abs], { encoding: 'utf8' }).trim() || null; } catch {}
  const distro = process.env.WSL_DISTRO_NAME;
  return distro ? `\\\\wsl.localhost\\${distro}${abs.replace(/\//g, '\\')}` : null;
}

// target: an http(s) address or a file path. Resolves to { opened, tried }: tried lists each failed attempt and why,
// so a tool can tell the person what it tried rather than only that it failed.
async function openInBrowser(target) {
  const isUrl = /^https?:\/\//.test(target), local = isUrl ? target : path.resolve(target), tried = [];
  const attempt = async (cmd, args, opts, label) => { const why = await run(cmd, args, opts, label); if (why) tried.push(why); return !why; };
  if (process.platform === 'win32') {
    const why = await new Promise((done) => exec(`start "" "${local}"`, (err) => done(err ? `start: ${err.message.split('\n')[0]}` : null)));
    return { opened: !why, tried: why ? [why] : [] };
  }
  if (process.platform === 'darwin') return { opened: await attempt('open', [local]), tried };
  if (isWSL()) {
    const win = isUrl ? target : windowsPath(target);
    if (win) {
      const env = { ...process.env, OPEN_TARGET: win, WSLENV: [process.env.WSLENV, 'OPEN_TARGET'].filter(Boolean).join(':') };
      const cmd = 'try { Start-Process -FilePath $env:OPEN_TARGET -ErrorAction Stop } catch { [Console]::Error.WriteLine($_.Exception.Message); exit 1 }';
      for (const ps of powershellPaths()) {
        if (ps.includes('/') && !fs.existsSync(ps)) continue;
        const ok = await attempt(ps, ['-NoProfile', '-NonInteractive', '-Command', cmd], { env }, `${ps} Start-Process ${win}`);
        if (ok) return { opened: true, tried };
        if (!tried[tried.length - 1].endsWith(': not found')) break; // PowerShell ran and refused: another copy would too
      }
    } else tried.push(`no Windows path for ${local}`);
    if (await attempt('wslview', [local])) return { opened: true, tried };
  }
  return { opened: await attempt('xdg-open', [local]), tried };
}

// The lines that tell the person where a file is: its full path, and under WSL the path to use from Windows.
function whereLines(file) {
  const abs = path.resolve(file), win = windowsPath(abs);
  return [`  ${abs}`, ...(win ? [`  From Windows (File Explorer or a browser's address bar): ${win}`] : [])];
}

module.exports = { openInBrowser, windowsPath, whereLines };
