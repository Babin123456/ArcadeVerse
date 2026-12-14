(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ResumeScrollPill = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const STORAGE_KEY = 'av_last_scroll_y';

  function shouldShowPill(savedY, currentY, minSaved = 350) {
    const s = Number(savedY) || 0;
    const c = Number(currentY) || 0;
    return s >= minSaved && Math.abs(c - s) > 120;
  }

  function saveScrollPosition(storage, scrollY) {
    const y = Math.max(0, Math.round(Number(scrollY) || 0));
    try {
      (storage || localStorage).setItem(STORAGE_KEY, String(y));
      return y;
    } catch (_) {
      return 0;
    }
  }

  function loadScrollPosition(storage) {
    try {
      return Math.max(0, Number((storage || localStorage).getItem(STORAGE_KEY)) || 0);
    } catch (_) {
      return 0;
    }
  }

  function mountResumePill() {
    if (typeof document === 'undefined') return null;
    const saved = loadScrollPosition(localStorage);
    if (!shouldShowPill(saved, window.scrollY || 0)) return null;

    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'av-resume-scroll-pill';
    pill.textContent = 'Resume Last Scroll Row';
    pill.addEventListener('click', () => {
      window.scrollTo({ top: saved, behavior: 'smooth' });
      pill.remove();
    });
    document.body.appendChild(pill);
    return pill;
  }

  return { STORAGE_KEY, shouldShowPill, saveScrollPosition, loadScrollPosition, mountResumePill };
}));
