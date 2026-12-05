// Runs inside the test page (page.evaluate). Measures what the rendered checks look at, in the active pane only.
// Anything inside a part Obsidian isn't drawing (the hidden reading view while editing, a folded callout) is skipped;
// the element itself still counts, so a theme rule that hides or shrinks it is caught.
function measurePage() {
  const view = document.querySelector('.workspace-leaf.mod-active .view-content');
  const surroundingsDrawn = (el) => !el.parentElement || el.parentElement.checkVisibility();
  const seen = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const label = (el) => {
    const where = el.closest('li, .cm-line, .callout, p');
    const classes = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '';
    return `${el.tagName.toLowerCase()}${classes}` + (where && where !== el ? ` in ${where.tagName.toLowerCase()}.${String(where.className).split(/\s+/)[0]}` : '');
  };
  const box = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return {
      what: label(el), left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height,
      display: cs.display, visibility: cs.visibility, opacity: Number(cs.opacity),
    };
  };
  const intersects = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  // Scroll the element into view the way a reader would, then name the ancestor (inside the pane) that still cuts it off.
  const clippedBy = (el) => {
    el.scrollIntoView({ block: 'center', inline: 'nearest' });
    const r = el.getBoundingClientRect();
    for (let a = el.parentElement; a && a !== view.parentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      const ar = a.getBoundingClientRect();
      if (cs.overflowX !== 'visible' && (r.left < ar.left - 1 || r.right > ar.right + 1)) return label(a);
      if (cs.overflowY !== 'visible' && (r.top < ar.top - 1 || r.bottom > ar.bottom + 1)) return label(a);
    }
    return null;
  };

  const eyeEls = [...view.querySelectorAll('a[data-href^="Background#^"]')].filter(surroundingsDrawn);
  const eyes = eyeEls.map(box);
  const checkboxes = [...view.querySelectorAll('input.task-list-item-checkbox')].filter(surroundingsDrawn).map(box);

  // Anything that pokes out past the screen's edge, unless it sits in a box made to scroll sideways (wide tables).
  // Measured before any scrolling below.
  const width = document.documentElement.clientWidth;
  const scrollsSideways = (el) => {
    for (let a = el.parentElement; a && a !== view.parentElement; a = a.parentElement) {
      const x = getComputedStyle(a).overflowX;
      if (x === 'auto' || x === 'scroll') return true;
    }
    return false;
  };
  const tooWide = [...view.querySelectorAll('*')]
    .filter((el) => !(el instanceof SVGElement && el.tagName !== 'svg')) // an icon's inner lines go with the icon
    .filter(seen)
    .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > width + 1 || r.left < -1); })
    .filter((el) => !scrollsSideways(el))
    .map(box);

  const CHIPS = [
    '.callout[data-callout="dates"] li > strong:first-of-type',
    '.callout[data-callout="dates"] li.task-list-item strong:first-of-type',
    'li.task-list-item.orka-dated > strong:first-of-type',
    'li.task-list-item.orka-dated > span > strong:first-of-type',
    '.dataview.inline-field :is(.inline-field-value, .inline-field-standalone-value)',
  ].join(', ');
  const chips = [...view.querySelectorAll(CHIPS)].filter(seen).map((el) => {
    const cut = clippedBy(el);
    const b = box(el);
    const li = el.closest('li');
    const eye = li && li.querySelector(':scope > a[data-href^="Background#^"], :scope > span > a[data-href^="Background#^"]');
    return {
      ...b,
      clippedBy: cut,
      textCut: el.scrollWidth > el.clientWidth + 1,
      coversEye: !!(eye && seen(eye) && intersects(b, eye.getBoundingClientRect())),
    };
  });
  eyeEls.forEach((el, i) => { eyes[i].clippedBy = seen(el.parentElement) ? clippedBy(el) : null; });

  return { eyes, checkboxes, chips, tooWide, pageWidth: width };
}

module.exports = { measurePage };
