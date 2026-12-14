// npm run open [name] [pdf]  ->  opens the project's exported single file (_share/<title>.html) in your browser, or with
//   "pdf" its PDF, and prints the file's full path (under WSL, also the path to use from Windows). Needs no server,
//   so it works when `npm run dev` can't stay running. Make the files first with `npm run share` and `npm run pdf`.
const fs = require('fs');
const path = require('path');
const { resolveDeck, main, readArgs } = require('./lib/deck.cjs');
const { openInBrowser, whereLines } = require('./lib/open.cjs');

const newest = (dir, ext) => (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
  .filter((f) => f.toLowerCase().endsWith(ext)).map((f) => path.join(dir, f))
  .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];

main(async () => {
  const { words } = readArgs({ usage: 'npm run open [name] [pdf]', max: 2 });
  if (words[1] && words[1] !== 'pdf') {
    throw Object.assign(new Error(`"${words[1]}" isn't something this tool opens.\n  Use:  npm run open [name] [pdf]`), { friendly: true });
  }
  const deck = resolveDeck(words[0]);
  const pdf = words[1] === 'pdf';
  const file = pdf ? newest(deck, '.pdf') : newest(path.join(deck, '_share'), '.html');
  const tool = pdf ? 'pdf' : 'share', name = words[0] || path.basename(deck);
  if (!file) {
    throw Object.assign(new Error(`No ${pdf ? 'PDF' : 'single file'} yet for ${name}. Make it with: npm run ${tool} ${name}`), { friendly: true });
  }
  const { opened, tried } = await openInBrowser(file);
  console.log(['', ...(opened ? [`  Opened ${pdf ? 'the PDF' : 'the talk in your browser'}:`]
    : ['  Couldn\'t open it from here. Tried:', ...tried.map((t) => '   - ' + t), '  Open this file yourself:']),
    ...whereLines(file), ...(pdf ? [] : ['  Keys: right arrow / space / click = next build, left = back, S = speaker notes, F = full screen']), ''].join('\n'));
});
