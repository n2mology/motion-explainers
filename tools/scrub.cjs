// npm run scrub  ->  scans every file git would publish for things that should stay private:
// email addresses, keys and tokens, absolute paths from your machine, agent-tool blocks and very large files.
// Add your own words (your name, employer, project names) one per line to .scrub-terms.txt; that file is
// git-ignored, and each line is a case-insensitive regular expression (start a line with cs: for case-sensitive).
//   node tools/scrub.cjs            files git would track now (working tree)
//   node tools/scrub.cjs --staged   exactly what the next commit holds (good as a pre-commit hook)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const { readArgs } = require('./lib/deck.cjs');
let staged;
try { staged = !!readArgs({ usage: 'npm run scrub [-- --staged]', max: 0, flags: ['--staged'] }).opt.staged; }
catch (e) { console.error('\n' + e.message + '\n'); process.exit(1); }
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'buffer', maxBuffer: 1 << 28 });

const RULES = [
  ['email address', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:com|org|net|edu|io|dev|ai|co|uk|de|fr|nl|ac|gov)\b/g],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['API key or token', /\b(?:sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[abposr]-[A-Za-z0-9-]{10,}|hf_[A-Za-z0-9]{30,})\b/g],
  ['secret assignment', /\b(?:api[_-]?key|secret|password|passwd|token)\b\s*[:=]\s*['"][^'"\s]{8,}['"]/gi],
  ['home folder path', /(?:\/home\/[a-z_][\w.-]*|\/Users\/[\w.-]+|[A-Za-z]:\\+Users\\+[\w.-]+)/g],
  ['machine drive path', /(?:\/mnt\/[a-z]\/|\b[A-Za-z]:[\\/](?![\\/]*path[\\/]+to[\\/]))/g],
  ['agent-tool block', /MANAGED BLOCK|rig (?:send|queue|whoami)|qitem-/g],
];
const SKIP_CONTENT = /\.(?:png|jpe?g|gif|webp|ico|woff2?|ttf|otf|pdf|mp[34]|mov|webm|zip|gz)$/i;
const MAX_BYTES = 5e6;

const termsFile = path.join(ROOT, '.scrub-terms.txt');
if (fs.existsSync(termsFile)) {
  fs.readFileSync(termsFile, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .forEach((t) => { const cs = t.startsWith('cs:'), src = cs ? t.slice(3) : t; RULES.push([`private term /${src}/`, new RegExp(src, cs ? 'g' : 'gi')]); });
}

let files;
try {
  files = (staged ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z') : git('ls-files', '--cached', '--others', '--exclude-standard', '-z'))
    .toString('utf8').split('\0').filter(Boolean);
} catch { console.error('scrub: this folder is not a git repository yet (run git init first).'); process.exit(2); }

const read = (f) => staged ? git('show', ':' + f) : fs.readFileSync(path.join(ROOT, f));
const hits = new Map(), counts = new Map(RULES.map(([n]) => [n, 0]));
let bytes = 0;
for (const f of files) {
  if (!staged && !fs.existsSync(path.join(ROOT, f))) continue;
  const buf = read(f); bytes += buf.length;
  const add = (rule, line, sample) => { counts.set(rule, (counts.get(rule) || 0) + 1); hits.set(`${f}:${line}`, `${rule}: ${sample}`); };
  if (buf.length > MAX_BYTES) add('file over 5 MB', 0, `${(buf.length / 1e6).toFixed(1)} MB`);
  if (f === 'tools/scrub.cjs' || SKIP_CONTENT.test(f)) continue; // the rules themselves would match
  buf.toString('utf8').split('\n').forEach((text, i) => {
    for (const [name, re] of RULES) { re.lastIndex = 0; const m = re.exec(text); if (m) add(name, i + 1, m[0].slice(0, 60)); }
  });
}

console.log(`\n  scrub: ${files.length} files (${(bytes / 1e6).toFixed(2)} MB) ${staged ? 'staged for commit' : 'that git would publish'}`);
for (const [name, n] of counts) console.log(`   ${String(n).padStart(4)}  ${name}`);
if (hits.size) {
  console.log('\n  Found:'); for (const [where, what] of hits) console.log(`   - ${where}  ${what}`);
  console.log('\n  Remove these (or git-ignore the file) before publishing.\n'); process.exit(1);
}
console.log('  Clean.\n');
