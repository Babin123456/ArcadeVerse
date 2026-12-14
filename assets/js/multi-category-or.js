(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MultiCategoryOr = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function toggleCategory(selectedSet, category) {
    const next = new Set(selectedSet || []);
    const cat = String(category || '').toLowerCase();
    if (!cat || cat === 'all') {
      next.clear();
      return next;
    }
    if (next.has(cat)) next.delete(cat);
    else next.add(cat);
    return next;
  }

  function filterByUnion(games, selectedSet) {
    const active = new Set(Array.from(selectedSet || []).map((c) => String(c).toLowerCase()));
    if (active.size === 0) return (games || []).slice();
    return (games || []).filter((g) => active.has(String(g.category || '').toLowerCase()));
  }

  return { toggleCategory, filterByUnion };
}));
