(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.A11yTouchTargets = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MIN_SIZE_PX = 44;
  const CLASS_NAME = 'a11y-touch-targets';

  function isCompliantTarget(widthPx, heightPx) {
    return Number(widthPx) >= MIN_SIZE_PX && Number(heightPx) >= MIN_SIZE_PX;
  }

  function toggleTouchTargets(rootEl, enabled) {
    const on = Boolean(enabled);
    if (rootEl && rootEl.classList) {
      rootEl.classList.toggle(CLASS_NAME, on);
    }
    return on;
  }

  return { MIN_SIZE_PX, CLASS_NAME, isCompliantTarget, toggleTouchTargets };
}));
