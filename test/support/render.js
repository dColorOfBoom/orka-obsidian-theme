// Draws a captured Obsidian pane with Obsidian's app.css, Dataview's styles and theme.css in headless Chromium,
// then measures it. Used by test/render.test.js.
const fs = require('node:fs');
const path = require('node:path');
const { obsidianAppCss } = require('./obsidian-app-css');

const ROOT = path.join(__dirname, '..', '..');
const FIXTURES = path.join(ROOT, 'test', 'fixtures');
const ORIGIN = 'http://orka.test';

const fixtureIndex = () => JSON.parse(fs.readFileSync(path.join(FIXTURES, 'fixtures.json'), 'utf8'));

const VARIANTS = {
  desktop: { width: 1280, height: 900 },
  phone: { width: 390, height: 844 },
};

/** Obsidian's body classes for one scheme and device: swap the scheme, and on a phone swap the Windows classes for the mobile ones. */
function bodyClassFor(captured, scheme, device) {
  const drop = new Set(['theme-light', 'theme-dark', 'is-focused']);
  if (device === 'phone') for (const c of ['mod-windows', 'is-frameless', 'is-maximized', 'show-ribbon']) drop.add(c);
  const classes = captured.split(/\s+/).filter((c) => c && !drop.has(c));
  classes.unshift(scheme === 'dark' ? 'theme-dark' : 'theme-light');
  if (device === 'phone') classes.push('is-mobile', 'is-phone');
  return classes.join(' ');
}

function pageHtml(name, meta, scheme, device) {
  const markup = fs.readFileSync(path.join(FIXTURES, `${name}.html`), 'utf8');
  return `<!doctype html>
<html style="${meta.htmlStyle}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${ORIGIN}/app.css">
<link rel="stylesheet" href="${ORIGIN}/dataview.css">
<link rel="stylesheet" href="${ORIGIN}/theme.css">
<style id="css-settings-manager">${meta.styleSettings}</style>
</head><body class="${bodyClassFor(meta.bodyClass, scheme, device)}" style="${meta.bodyStyle}">${markup}</body></html>`;
}

/** Serve the stylesheets from memory for every page in this browser context. themeCss defaults to the working copy. */
async function serveStyles(context, obsidianVersion, themeCss = fs.readFileSync(path.join(ROOT, 'theme.css'), 'utf8')) {
  const files = {
    '/app.css': obsidianAppCss(obsidianVersion),
    '/dataview.css': fs.readFileSync(path.join(ROOT, 'test', 'vendor', 'dataview.css'), 'utf8'),
    '/theme.css': themeCss,
  };
  await context.route(`${ORIGIN}/**`, (route) => {
    const body = files[new URL(route.request().url()).pathname];
    if (body === undefined) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ status: 200, contentType: 'text/css', body });
  });
}

/** Open one fixture in one scheme and device. Returns the page, ready to measure. */
async function openFixture(context, name, scheme, device) {
  const meta = fixtureIndex()[name];
  const page = await context.newPage();
  await page.setViewportSize(VARIANTS[device]);
  await page.route(`${ORIGIN}/page`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: pageHtml(name, meta, scheme, device) }));
  await page.goto(`${ORIGIN}/page`, { waitUntil: 'load' });
  if (device === 'phone') {
    // The captures come from the PC. On a phone Obsidian shows one tab group at a time and marks it mod-visible.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('.mod-root .workspace-tabs.mod-active, .mod-root .workspace-split')) el.classList.add('mod-visible');
    });
  }
  await page.evaluate(() => document.fonts.ready);
  // Let entrance animations and transitions finish, so every run measures the same resting page.
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]));
  return page;
}

module.exports = { VARIANTS, fixtureIndex, bodyClassFor, serveStyles, openFixture };
