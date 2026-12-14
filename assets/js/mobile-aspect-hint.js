(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MobileAspectHint = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function detectOrientation(width, height) {
    return Number(width) >= Number(height) ? 'landscape' : 'portrait';
  }

  function shouldShowAspectHint(preferredOrientation, viewportW, viewportH, dismissed) {
    if (dismissed) return false;
    if (!preferredOrientation || preferredOrientation === 'any') return false;
    const current = detectOrientation(viewportW, viewportH);
    return current !== preferredOrientation;
  }

  function formatHintMessage(preferredOrientation) {
    return preferredOrientation === 'landscape'
      ? 'Rotate device to landscape for the best view.'
      : 'Rotate device to portrait for the best view.';
  }

  return { detectOrientation, shouldShowAspectHint, formatHintMessage };
}));
