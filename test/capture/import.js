// Turns captures from orka-capture.js into test fixtures.
// Run: node test/capture/import.js <capture.json>...
// Each capture becomes test/fixtures/<name>.html (the pane's markup) plus an entry in test/fixtures/fixtures.json
// (the classes Obsidian had on <body>, the Obsidian version, and the sizes the live app drew).
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'fixtures');
const INDEX = path.join(DIR, 'fixtures.json');

const index = fs.existsSync(INDEX) ? JSON.parse(fs.readFileSync(INDEX, 'utf8')) : {};
for (const file of process.argv.slice(2)) {
  const capture = JSON.parse(fs.readFileSync(file, 'utf8'));
  const settings = capture.styles.find((s) => s.id === 'css-settings-manager');
  fs.writeFileSync(path.join(DIR, `${capture.name}.html`), capture.html + '\n');
  index[capture.name] = {
    captured: capture.captured,
    obsidian: capture.obsidian.version,
    mode: capture.mode,
    htmlStyle: capture.htmlStyle,
    bodyClass: capture.bodyClass,
    bodyStyle: capture.bodyStyle,
    styleSettings: settings ? settings.text : '',
    live: capture.live,
  };
  console.log(`${capture.name}: ${capture.mode}, Obsidian ${capture.obsidian.version}`);
}
fs.writeFileSync(INDEX, JSON.stringify(index, null, 2) + '\n');
