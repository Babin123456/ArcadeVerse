(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CategoryProgressPill = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function computeCategoryProgress(games, playedSlugs, category) {
    const cat = String(category || 'all').toLowerCase();
    const playedSet = new Set(Array.isArray(playedSlugs) ? playedSlugs : Array.from(playedSlugs || []));
    const inGenre = cat === 'all'
      ? (games || [])
      : (games || []).filter((g) => String(g.category || '').toLowerCase() === cat);
    const total = inGenre.length;
    const played = inGenre.filter((g) => playedSet.has(g.slug || g.id)).length;
    const percent = total > 0 ? Math.round((played / total) * 100) : 0;
    return {
      category: cat,
      played,
      total,
      percent,
      label: `Played ${played} / ${total} Games in ${cat === 'all' ? 'Catalog' : cat}`
    };
  }

  return { computeCategoryProgress };
}));
