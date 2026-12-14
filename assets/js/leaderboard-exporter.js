(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LeaderboardExporter = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function escapeCsvCell(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function toCsv(rows) {
    const header = ['rank', 'github', 'gamesCount', 'categories'];
    const lines = [header.join(',')];
    (rows || []).forEach((r, idx) => {
      const cats = Array.isArray(r.categories) ? r.categories.join(';') : String(r.categories || '');
      lines.push([
        escapeCsvCell(r.rank ?? idx + 1),
        escapeCsvCell(r.github || r.author || ''),
        escapeCsvCell(r.gamesCount ?? 0),
        escapeCsvCell(cats)
      ].join(','));
    });
    return lines.join('\r\n');
  }

  function toJsonSnapshot(rows, filterQuery = '') {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      filterQuery: String(filterQuery || ''),
      totalContributors: Array.isArray(rows) ? rows.length : 0,
      roster: rows || []
    }, null, 2);
  }

  return { escapeCsvCell, toCsv, toJsonSnapshot };
}));
