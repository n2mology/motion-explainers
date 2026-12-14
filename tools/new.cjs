// npm run new <name> -- [--format deck] [--dir <folder>] [--switch]   (npm keeps --flags unless a -- comes first)
//   --switch: the project exists and step 3 chose another format. Moves its index.html, css/ and js/ to _old-<format>/,
//   copies the new template in, and keeps STATE.md (with the format line changed) and the step files.
//   Copies a template and the engine into projects/<name>/ (or into <folder>) as a starting point. A project in
//   another folder leaves projects/<name>.path pointing to it, so every tool still finds it by its name.
//   --format picks the template (a folder in templates/; see templates/INDEX.md). The project keeps its own copy of the
//   engine, and STATE.md records the starter version it came from, so updating the starter never changes the project.
const fs = require('fs');
const path = require('path');
const { ROOT, TEMPLATES, PROJECTS, VERSION, ensureVendor, main, readArgs } = require('./lib/deck.cjs');

const friendly = (msg) => Object.assign(new Error(msg), { friendly: true });

main(async () => {
  const { words, opt } = readArgs({ usage: 'npm run new <name> -- [--format <format>] [--dir <folder>] [--switch]',
    values: ['--format', '--dir'], flags: ['--switch'] });
  const format = opt.format || 'deck', dir = opt.dir;
  const name = (words[0] || '').trim();
  const sw = !!opt.switch;
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(name)) {
    throw friendly('Give the project a short name in lowercase letters, digits and dashes, e.g.\n  npm run new my-talk');
  }
  // `npm run new --format guide` (no --) reaches the tool as just "guide": a project named after a format is that slip.
  if (fs.existsSync(path.join(TEMPLATES, name, 'index.html'))) {
    throw friendly(`"${name}" is the name of a format, not a project. To pick a format:\n  npm run new <name> -- --format ${name}`);
  }
  const tpl = path.join(TEMPLATES, format);
  if (!/^[a-z0-9-]+$/.test(format) || !fs.existsSync(path.join(tpl, 'index.html'))) {
    const have = fs.readdirSync(TEMPLATES).filter((t) => fs.existsSync(path.join(TEMPLATES, t, 'index.html')));
    throw friendly(`No template called "${format}". Formats: ${have.join(', ')}.`);
  }
  const pointer = path.join(PROJECTS, `${name}.path`);
  const pointed = fs.existsSync(pointer) ? fs.readFileSync(pointer, 'utf8').trim() : null;
  if (pointed && !sw) throw friendly(`There is already a project called ${name}, in ${pointed}. Pick another name.`);
  const inside = path.join(PROJECTS, name);
  if (dir && !sw && fs.existsSync(inside) && fs.readdirSync(inside).length) throw friendly(`There is already a project called ${name}, in ${path.relative(ROOT, inside)}. Pick another name.`);
  const dest = dir ? path.resolve(dir) : pointed || path.join(PROJECTS, name);
  const shown = path.relative(ROOT, dest).startsWith('..') ? dest : path.relative(ROOT, dest);
  const stateFile = path.join(dest, 'STATE.md');
  let state = null;
  if (sw) {
    if (!fs.existsSync(stateFile)) throw friendly(`--switch needs an existing project with a STATE.md; ${shown} has none.`);
    state = fs.readFileSync(stateFile, 'utf8');
    const was = (state.match(/^format:\s*(\S+)/m) || [])[1] || 'old';
    if (was === format) throw friendly(`${shown} is already a ${format}.`);
    const old = path.join(dest, `_old-${was}`);
    fs.mkdirSync(old, { recursive: true });
    for (const f of ['index.html', 'css', 'js']) if (fs.existsSync(path.join(dest, f))) fs.renameSync(path.join(dest, f), path.join(old, f));
    for (const f of ['engine', 'vendor']) fs.rmSync(path.join(dest, f), { recursive: true, force: true });
    state = state.replace(/^format:.*$/m, `format: ${format}`);
  } else if (fs.existsSync(dest) && fs.readdirSync(dest).length) throw friendly(`${shown} already exists and isn't empty. Pick another name or folder.`);
  // Skip everything a tool generates (the same list as .gitignore), so a new project starts clean.
  const skip = new Set(['vendor', 'engine', 'modules', 'node_modules', '_check', '_shots', '_share', '_upgrade-backup', '_compare', '_refs', 'stills', 'STATE.md']);
  const media = /\.(pdf|mp4|mov|webm|mkv)$/i;
  fs.cpSync(tpl, dest, { recursive: true, filter: (src) => {
    const b = path.basename(src);
    return !skip.has(b) && !b.endsWith('_shots') && !media.test(b);
  } });
  ensureVendor(dest);
  const html = path.join(dest, 'index.html');
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`));
  // The alignment steps (skills/) resume at the first step that isn't approved; each step updates its own line.
  const steps = ['0 get: done', '1 read: todo', '2 ask: todo', '3 recommend: todo', '4 demo: todo', '5 target: todo', '6 storyboard: todo', '7 build: todo'];
  fs.writeFileSync(stateFile, state || `# ${name}\n\nstarter: ${VERSION}\nformat: ${format}\n\n## Steps (todo, draft, approved <date>, stale)\n${steps.join('\n')}\n`);
  if (dir && !sw) { fs.mkdirSync(PROJECTS, { recursive: true }); fs.writeFileSync(pointer, dest + '\n'); }
  const ref = name;
  console.log(`\n  ${sw ? 'Switched to' : 'New'} ${format}: ${shown}  (a copy of the ${format} template, ready to edit)\n\n` +
    `  See it:    npm run dev ${ref}\n  Test it:   npm run check ${ref}\n  PDF:       npm run pdf ${ref}\n`);
});
