(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DocsHeadingAnchors = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section';
  }

  function assignUniqueIds(headings) {
    const counts = new Map();
    return (headings || []).map((h) => {
      const base = h.id || slugify(h.textContent);
      const seen = counts.get(base) || 0;
      counts.set(base, seen + 1);
      const uniqueId = seen === 0 ? base : `${base}-${seen}`;
      if (h && typeof h === 'object') h.id = uniqueId;
      return uniqueId;
    });
  }

  function buildPermalink(baseUrl, id) {
    const cleanBase = String(baseUrl || '').split('#')[0];
    return `${cleanBase}#${encodeURIComponent(id)}`;
  }

  function attachHeadingAnchors(rootEl) {
    if (!rootEl || typeof document === 'undefined') return [];
    const headings = Array.from(rootEl.querySelectorAll('h2, h3'));
    const ids = assignUniqueIds(headings);
    headings.forEach((h, idx) => {
      if (h.querySelector('.av-heading-anchor')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'av-heading-anchor';
      btn.textContent = '#';
      btn.setAttribute('aria-label', `Copy link to ${h.textContent}`);
      btn.addEventListener('click', () => {
        const url = buildPermalink(window.location.href, ids[idx]);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        btn.classList.add('copied');
        setTimeout(() => btn.classList.remove('copied'), 1200);
      });
      h.appendChild(btn);
    });
    return ids;
  }

  return { slugify, assignUniqueIds, buildPermalink, attachHeadingAnchors };
}));
