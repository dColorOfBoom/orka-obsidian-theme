// Same look? Draws every fixture (light, dark, desktop, phone) with theme.css from a git ref and with the working copy,
// and lists every element whose box or main styles differ. For clean-ups that should change nothing on screen.
// Run: node test/same-look.js [ref]   (ref defaults to HEAD)
// Covers only what the fixtures hold; hover states and panes without a fixture aren't compared.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { VARIANTS, fixtureIndex, serveStyles, openFixture } = require('./support/render');

const ROOT = path.join(__dirname, '..');
const PROPS = ['color', 'background-color', 'background-image', 'border-top-color', 'border-left-color', 'border-top-width',
  'border-left-width', 'border-radius', 'opacity', 'margin-top', 'margin-left', 'margin-right', 'margin-bottom', 'padding-top',
  'padding-left', 'padding-right', 'padding-bottom', 'font-size', 'font-weight', 'font-family', 'line-height', 'position', 'top',
  'right', 'left', 'display', 'overflow-x', 'overflow-y', 'box-shadow', 'text-decoration-line', 'visibility', 'z-index',
  'content', 'float', 'text-align', 'text-transform', 'letter-spacing'];

/** One line per element in the active pane: tag, box, and its main styles (and its ::before/::after). */
function describePane(props) {
  const view = document.querySelector('.workspace-leaf.mod-active .view-content');
  const styles = (el, pseudo) => { const cs = getComputedStyle(el, pseudo); return props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'); };
  return [...view.querySelectorAll('*')]
    .filter((el) => !(el instanceof SVGElement && el.tagName !== 'svg'))
    .map((el) => {
      const r = el.getBoundingClientRect();
      const box = [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10).join(',');
      return `${el.tagName.toLowerCase()}.${String(el.className).split(/\s+/)[0]} @${box} | ${styles(el)} | before ${styles(el, '::before')} | after ${styles(el, '::after')}`;
    });
}

async function describeAll(browser, themeCss) {
  const out = {};
  for (const [name, meta] of Object.entries(fixtureIndex())) {
    const context = await browser.newContext();
    await serveStyles(context, meta.obsidian, themeCss);
    for (const scheme of ['light', 'dark']) for (const device of Object.keys(VARIANTS)) {
      const page = await openFixture(context, name, scheme, device);
      out[`${name}, ${scheme}, ${device}`] = await page.evaluate(describePane, PROPS);
      await page.close();
    }
    await context.close();
  }
  return out;
}

(async () => {
  const ref = process.argv[2] || 'HEAD';
  const before = execFileSync('git', ['show', `${ref}:theme.css`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString('utf8');
  const after = fs.readFileSync(path.join(ROOT, 'theme.css'), 'utf8');
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const [a, b] = [await describeAll(browser, before), await describeAll(browser, after)];
  await browser.close();
  let changed = 0;
  for (const variant of Object.keys(a)) {
    a[variant].forEach((line, i) => {
      if (line === b[variant][i]) return;
      changed += 1;
      if (changed <= 20) {
        const was = line.split(/ \| |;/), now = b[variant][i].split(/ \| |;/);
        console.log(`${variant}: ${line.split(' ')[0]}  ${was.filter((x, j) => x !== now[j]).join('; ')}  →  ${now.filter((x, j) => x !== was[j]).join('; ')}`);
      }
    });
  }
  console.log(changed ? `${changed} elements differ from ${ref}.` : `Same look as ${ref}: no element differs.`);
  process.exitCode = changed ? 1 : 0;
})();
