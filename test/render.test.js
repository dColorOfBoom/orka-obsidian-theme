// Rendered checks: real Obsidian panes (captured from the vault, words replaced with x's) drawn with Obsidian's own
// app.css and theme.css in headless Chromium, in light and dark, at desktop and phone width.
// Reading the CSS can't catch two rules that only break together when drawn (the 1.3.7 eye bug); these can.
//
// Run: npm install, then npm test. The first run downloads Obsidian's app.css into test/.cache.
// No Playwright browser installed? Point CHROME_PATH at any Chrome or Chromium, or run `npx playwright install chromium`.
// Screenshots of every variant land in test/output/ (not committed) for a look by eye.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { VARIANTS, fixtureIndex, serveStyles, openFixture } = require('./support/render');
const { measurePage } = require('./support/measure');

const OUTPUT = path.join(__dirname, 'output');
const SCHEMES = ['light', 'dark'];
const fixtures = fixtureIndex();
const sizes = (boxes) => boxes.filter((b) => b.w > 0).map((b) => `${Math.round(b.w)}x${Math.round(b.h)}`).sort();
const show = (items) => items.map((b) => `${b.what} (${Math.round(b.w)}x${Math.round(b.h)}${b.clippedBy ? `, cut off by ${b.clippedBy}` : ''})`).join('\n  ');

let browser;
const contexts = new Map();
test.before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  fs.mkdirSync(OUTPUT, { recursive: true });
});
test.after(async () => { if (browser) await browser.close(); });

async function measure(name, scheme, device) {
  const version = fixtures[name].obsidian;
  if (!contexts.has(version)) {
    const context = await browser.newContext();
    await serveStyles(context, version);
    contexts.set(version, context);
  }
  const page = await openFixture(contexts.get(version), name, scheme, device);
  await page.screenshot({ path: path.join(OUTPUT, `${name}-${scheme}-${device}.png`) });
  const m = await page.evaluate(measurePage);
  await page.close();
  return m;
}

for (const name of Object.keys(fixtures)) {
  test(`${name}: the test page draws eyes and checkboxes at the sizes the live app drew`, async () => {
    const m = await measure(name, 'light', 'desktop');
    assert.deepEqual(sizes(m.eyes), sizes(fixtures[name].live.eyes));
    assert.deepEqual(sizes(m.checkboxes), sizes(fixtures[name].live.checkboxes));
  });

  for (const scheme of SCHEMES) {
    for (const device of Object.keys(VARIANTS)) {
      test(`${name}, ${scheme}, ${device}`, async (t) => {
        const m = await measure(name, scheme, device);

        await t.test('every Background eye is at least 10×10 px, shown, and not cut off', () => {
          const bad = m.eyes.filter((e) => e.w < 10 || e.h < 10 || e.display === 'none' || e.visibility !== 'visible' || e.opacity < 0.3 || e.clippedBy);
          assert.equal(bad.length, 0, `eyes that don't show:\n  ${show(bad)}`);
        });

        await t.test('every to-do circle is at least 16 px', () => {
          const bad = m.checkboxes.filter((c) => c.w < 16 || c.h < 16);
          assert.equal(bad.length, 0, `circles too small:\n  ${show(bad)}`);
        });

        await t.test('date chips are whole: text not cut, box not cut off, not over the eye', () => {
          const bad = m.chips.filter((c) => c.textCut || c.clippedBy || c.coversEye);
          assert.equal(bad.length, 0, `chips cut off:\n  ${show(bad)}`);
        });

        if (device === 'phone') {
          await t.test('nothing pokes out past the screen edge (wide tables scroll instead)', () => {
            assert.equal(m.tooWide.length, 0, `wider than the ${m.pageWidth}px screen:\n  ${show(m.tooWide)}`);
          });
        }
      });
    }
  }
}
