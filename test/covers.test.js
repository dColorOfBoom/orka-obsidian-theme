// Rendered check: Reading Room covers at night.
// Covers kept in a "reading-room" folder carry their own frame and tones, so dark mode must leave them as drawn.
// A traced picture that gets flipped shows as a photo negative. Loose line drawings anywhere else still flip.
//
// Run: npm test. Uses the same browser as render.test.js (CHROME_PATH, or Playwright's own Chromium).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const css = fs.readFileSync(path.join(__dirname, '..', 'theme.css'), 'utf8');
const ORIGIN = 'http://orka.test';
const FLIPPED = 'invert(0.88) hue-rotate(180deg)';
const AS_DRAWN = 'none';
const PC = 'app://abc123/C:/Vault/_Tools/Attachments';
const PHONE = 'capacitor://localhost/_capacitor_file_/var/Vault/_Tools/Attachments';

/** One picture on a clipping page, or in a front-page table of the newspaper page. */
function pageHtml(scheme, pageClass, src) {
  const picture = `<img src="${src}">`;
  const body = pageClass === 'gazette'
    ? `<table class="dataview table-view-table"><tbody><tr><td><span>${picture}</span></td></tr></tbody></table>`
    : `<p><span class="internal-embed image-embed">${picture}</span></p>`;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${ORIGIN}/theme.css"></head>
<body class="theme-${scheme}"><div class="markdown-reading-view"><div class="markdown-preview-view markdown-rendered ${pageClass}">${body}</div></div></body></html>`;
}

const CASES = [
  ['dark', 'clipping', `${PC}/reading-room/a-cover.svg?1796`, AS_DRAWN, 'a cover on its clipping page stays as drawn'],
  ['dark', 'gazette', `${PC}/reading-room/a-cover.svg?1796`, AS_DRAWN, 'a cover in the front-page table stays as drawn'],
  ['dark', 'gazette', `${PHONE}/reading-room/a-cover.svg`, AS_DRAWN, 'a cover on the phone stays as drawn'],
  ['dark', 'clipping', `${PC}/drawings/a-line-drawing.svg?1`, FLIPPED, 'a line drawing kept elsewhere still flips'],
  ['dark', 'gazette', `${PC}/reading-room/a-photo.png`, AS_DRAWN, 'a photo is never flipped'],
  ['light', 'clipping', `${PC}/drawings/a-line-drawing.svg?1`, AS_DRAWN, 'nothing flips by day'],
];

let browser;
test.before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }); });
test.after(async () => { if (browser) await browser.close(); });

for (const [scheme, pageClass, src, expected, what] of CASES) {
  test(`covers, ${scheme}, ${pageClass}: ${what}`, async () => {
    const page = await browser.newPage();
    // theme.css is served as a file, as in the app. Pasted into a <style> tag it gets cut short.
    await page.route(`${ORIGIN}/theme.css`, (route) => route.fulfill({ status: 200, contentType: 'text/css', body: css }));
    await page.route(`${ORIGIN}/page`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: pageHtml(scheme, pageClass, src) }));
    await page.goto(`${ORIGIN}/page`, { waitUntil: 'load' });
    const filter = await page.evaluate(() => getComputedStyle(document.querySelector('img')).filter);
    await page.close();
    assert.equal(filter, expected);
  });
}
