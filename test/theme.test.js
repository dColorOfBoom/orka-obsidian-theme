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
