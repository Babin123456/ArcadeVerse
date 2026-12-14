(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FaqKeywordFilter = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function filterFaqItems(items, query) {
    const q = String(query || '').trim().toLowerCase();
    return (items || []).map((item) => {
      const text = `${item.question || ''} ${item.answer || ''}`.toLowerCase();
      return { item, visible: !q || text.includes(q) };
    });
  }

  function setAllExpanded(detailsList, expanded) {
    let count = 0;
    (detailsList || []).forEach((el) => {
      if (el && typeof el === 'object') {
        el.open = Boolean(expanded);
        count++;
      }
    });
    return count;
  }

  return { filterFaqItems, setAllExpanded };
}));
