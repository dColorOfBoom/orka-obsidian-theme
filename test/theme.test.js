// Run: node --test   (Node 18+). Checks on theme.css that a stylesheet linter can't express.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.join(__dirname, '..', 'theme.css'), 'utf8');

/** The head of the @media block that position `at` sits in, or '' at the top level. */
function enclosingMedia(at) {
  let depth = 0;
  for (let i = at - 1; i >= 0; i -= 1) {
    if (css[i] === '}') depth += 1;
    if (css[i] === '{') {
      if (depth === 0) {
        const head = css.slice(css.lastIndexOf('}', i) + 1, i).replace(/\/\*[\s\S]*?\*\//g, '').trim();
        return head.startsWith('@media') ? head : '';
      }
      depth -= 1;
    }
  }
  return '';
}

test('Start today turns coral on hover only with a real pointer (no sticky coral after a tap on the phone)', () => {
  const rules = [...css.matchAll(/\.orka-buttons \.orka-button:hover\s*\{/g)];
  assert.ok(rules.length > 0);
  for (const rule of rules) {
    const block = css.slice(rule.index, css.indexOf('}', rule.index));
    if (!/--vl-coral-ink/.test(block)) continue;
    assert.equal(enclosingMedia(rule.index), '@media (hover: hover) and (pointer: fine)');
  }
});

test('every brace closes: the stylesheet parses to the end (comments and strings aside)', () => {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  let depth = 0;
  for (const ch of bare) {
    if (ch === '{') depth += 1;
    if (ch === '}') { depth -= 1; assert.ok(depth >= 0, 'a } with no { before it'); }
  }
  assert.equal(depth, 0);
});

test('phone and iPad: the ORKA pane and the to-do popover are styled (ORKA Helper 1.4)', () => {
  for (const selector of ['.orka-side-section', '.orka-jump .orka-jump-item', '.orka-pop .orka-pop-action']) assert.ok(css.includes(selector), selector);
  assert.match(css, /\.orka-cal-grid \{ grid-template-columns: repeat\(7, minmax\(0, 1fr\)\); \}/); // the calendar fits a narrow pane
});

test('the coloured-dot rules are gone: nothing sizes a to-do\'s last block link in em any more (it collapsed the eye in 1.3.7)', () => {
  assert.doesNotMatch(css, /data-href\*="#\^"/);
  assert.doesNotMatch(css, /data-href\^="Dots#\^"/);
  const eye = css.match(/a\.internal-link\[data-href\^="Background#\^"\] \{[^}]*\}/)[0];
  assert.match(eye, /width: 13px;/);
  assert.match(eye, /height: 13px;/);
}); // The eye's drawn size is checked in render.test.js.
