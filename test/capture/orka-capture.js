// Runs in Obsidian's developer console. Captures the active pane as a test fixture for the ORKA theme,
// with every word and number replaced (letters become x/X, digits 0) so no personal text leaves the vault.
// Usage: orkaCap('daily-reading') → writes ~/Claude Files/orka-fixtures/daily-reading.json.
(() => {
  const KEEP_HEADINGS = new Set(['Today', 'Dates ahead', 'Tomorrow (plan ahead)', 'Coming up', 'Waiting', 'Deck']);
  const KEEP_ATTRS = new Set(['class', 'style', 'role', 'dir', 'type', 'checked', 'tabindex', 'contenteditable', 'spellcheck',
    'draggable', 'data-callout', 'data-callout-metadata', 'data-callout-fold', 'data-task', 'data-line', 'data-type',
    'data-mode', 'data-language', 'data-ignore-swipe', 'data-section', 'data-collapsed', 'colspan', 'rowspan', 'width', 'height',
    'target', 'rel', 'data-property-key', 'data-property-type', 'data-property-count',
    'data-vl-letter', 'data-vl-hue', 'data-vl-line', 'data-dv-key', 'data-dv-norm-key', 'data-tooltip-position']);
  const scrubText = (s) => s.replace(/\p{Lu}/gu, 'X').replace(/\p{Ll}|\p{Lo}|\p{Lt}|\p{Lm}/gu, 'x').replace(/\d/g, '0');
  const scrubHref = (v) => {
    const m = v.match(/^(Background|Dots)#\^/);
    if (m) return m[0] + 'aaaaaa';
    if (/^[a-z]+:\/\//i.test(v)) return 'https://example.com/';
    if (v.includes('#^')) return scrubText(v.split('#^')[0]) + '#^aaaaaa';
    return scrubText(v);
  };
  const GREY = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="#999"/></svg>');

  function scrubTree(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const all = [root];
    while (walker.nextNode()) all.push(walker.currentNode);
    for (const node of all) {
      if (node.nodeType === Node.TEXT_NODE) {
        const p = node.parentElement;
        if (p && (p.closest('svg') || p.tagName === 'STYLE')) continue;
        node.textContent = scrubText(node.textContent);
        continue;
      }
      if (node.tagName === 'SCRIPT') { node.remove(); continue; }
      if (node.closest('svg')) continue; // icon drawings carry no text
      for (const attr of [...node.attributes]) {
        const n = attr.name;
        if (KEEP_ATTRS.has(n)) continue;
        if (n === 'href' || n === 'data-href') node.setAttribute(n, scrubHref(attr.value));
        else if (n === 'data-heading') node.setAttribute(n, KEEP_HEADINGS.has(attr.value) ? attr.value : scrubText(attr.value));
        else if (n === 'src' || n === 'srcset') node.setAttribute(n, n === 'src' ? GREY : '');
        else node.setAttribute(n, scrubText(attr.value));
      }
    }
    return root;
  }

  // A shallow copy of each ancestor up to <body>, so selectors like `.mod-root .workspace-leaf` still match.
  function wrapInAncestors(leafEl, clone) {
    let inner = clone;
    for (let el = leafEl.parentElement; el && el !== document.body; el = el.parentElement) {
      const shell = el.cloneNode(false);
      for (const attr of [...shell.attributes]) if (attr.name !== 'class' && attr.name !== 'style' && attr.name !== 'data-type') shell.removeAttribute(attr.name);
      shell.appendChild(inner);
      inner = shell;
    }
    return inner;
  }

  // What the live app shows, to check later that the test page draws the same sizes.
  function measure(root) {
    const box = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { w: +r.width.toFixed(1), h: +r.height.toFixed(1), display: cs.display, visibility: cs.visibility, opacity: cs.opacity }; };
    return {
      eyes: [...root.querySelectorAll('a[data-href^="Background#^"]')].map(box),
      checkboxes: [...root.querySelectorAll('input.task-list-item-checkbox')].map(box),
      viewWidth: root.getBoundingClientRect().width,
    };
  }

  window.orkaCap = (name) => {
    const leafEl = app.workspace.activeLeaf.view.containerEl.closest('.workspace-leaf');
    const live = measure(leafEl);
    const clone = scrubTree(leafEl.cloneNode(true));
    const tree = wrapInAncestors(leafEl, clone);
    const styles = [...document.head.querySelectorAll('style')].map((s) => ({ id: s.id || '', length: s.textContent.length, text: s.id === 'css-settings-manager' ? s.textContent : '' }));
    const links = [...document.head.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.getAttribute('href'));
    const fixture = {
      name,
      captured: new Date().toISOString().slice(0, 10),
      obsidian: { version: require('electron').ipcRenderer.sendSync('version'), userAgent: navigator.userAgent },
      mode: app.workspace.activeLeaf.getViewState().state?.mode || '',
      htmlClass: document.documentElement.className,
      htmlStyle: document.documentElement.getAttribute('style') || '',
      bodyClass: document.body.className,
      bodyStyle: document.body.getAttribute('style') || '',
      styles, links, live,
      html: tree.outerHTML,
    };
    const json = JSON.stringify(fixture);
    const dir = require('path').join(require('os').homedir(), 'Claude Files', 'orka-fixtures');
    require('fs').mkdirSync(dir, { recursive: true });
    require('fs').writeFileSync(require('path').join(dir, name + '.json'), json);
    return `${name}: ${json.length} chars, ${live.eyes.length} eyes, ${live.checkboxes.length} checkboxes`;
  };
  return 'orkaCap ready';
})();
