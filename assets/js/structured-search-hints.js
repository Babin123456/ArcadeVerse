(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StructuredSearchHints = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseSearchQuery(raw) {
    const tokens = { tags: [], authors: [], phrases: [], terms: [] };
    const str = String(raw || '');
    const re = /"([^"]+)"|(\S+)/g;
    let m;
    while ((m = re.exec(str)) !== null) {
      if (m[1]) {
        tokens.phrases.push(m[1].toLowerCase());
      } else if (m[2]) {
        const tok = m[2];
        if (tok.toLowerCase().startsWith('tag:') && tok.length > 4) {
          tokens.tags.push(tok.slice(4).toLowerCase());
        } else if (tok.toLowerCase().startsWith('author:') && tok.length > 7) {
          tokens.authors.push(tok.slice(7).toLowerCase());
        } else {
          tokens.terms.push(tok.toLowerCase());
        }
      }
    }
    return tokens;
  }

  function matchesGame(game, parsed) {
    const title = String(game.title || '').toLowerCase();
    const desc = String(game.description || '').toLowerCase();
    const cat = String(game.category || '').toLowerCase();
    const author = String(game.github || game.author || '').toLowerCase();
    const tags = Array.isArray(game.tags) ? game.tags.map((t) => String(t).toLowerCase()) : [];

    for (const t of parsed.tags) {
      if (cat !== t && !tags.includes(t)) return false;
    }
    for (const a of parsed.authors) {
      if (!author.includes(a)) return false;
    }
    for (const p of parsed.phrases) {
      if (!title.includes(p) && !desc.includes(p)) return false;
    }
    for (const w of parsed.terms) {
      if (!title.includes(w) && !desc.includes(w) && !cat.includes(w)) return false;
    }
    return true;
  }

  return { parseSearchQuery, matchesGame };
}));
