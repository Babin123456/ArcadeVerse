(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.A11yUnderlineLinks = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const STORAGE_KEY = 'av_a11y_underline_links';
  const CLASS_NAME = 'a11y-underline-links';

  function loadEnabled(storage) {
    try {
      return (storage || localStorage).getItem(STORAGE_KEY) === 'true';
    } catch (_) {
      return false;
    }
  }

  function setEnabled(enabled, rootEl, storage) {
    const val = Boolean(enabled);
    if (rootEl && rootEl.classList) {
      rootEl.classList.toggle(CLASS_NAME, val);
    }
    try {
      (storage || localStorage).setItem(STORAGE_KEY, String(val));
    } catch (_) {}
    return val;
  }

  return { STORAGE_KEY, CLASS_NAME, loadEnabled, setEnabled };
}));
