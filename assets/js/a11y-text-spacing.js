(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.A11yTextSpacing = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const DEFAULTS = { lineHeight: 1.5, letterSpacing: 0.12, wordSpacing: 0.16 };

  function clampSpacing(opts) {
    const src = opts || {};
    return {
      lineHeight: Math.min(2.2, Math.max(1.2, Number(src.lineHeight) || DEFAULTS.lineHeight)),
      letterSpacing: Math.min(0.3, Math.max(0, Number(src.letterSpacing) ?? DEFAULTS.letterSpacing)),
      wordSpacing: Math.min(0.4, Math.max(0, Number(src.wordSpacing) ?? DEFAULTS.wordSpacing))
    };
  }

  function applySpacing(rootEl, opts) {
    const safe = clampSpacing(opts);
    if (rootEl && rootEl.style && rootEl.style.setProperty) {
      rootEl.style.setProperty('--av-line-height', String(safe.lineHeight));
      rootEl.style.setProperty('--av-letter-spacing', `${safe.letterSpacing}em`);
      rootEl.style.setProperty('--av-word-spacing', `${safe.wordSpacing}em`);
    }
    return safe;
  }

  return { DEFAULTS, clampSpacing, applySpacing };
}));
