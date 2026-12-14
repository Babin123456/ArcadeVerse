(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ToastStacker = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function createToastQueue(maxVisible = 4) {
    const cap = Math.max(1, Number(maxVisible) || 4);
    let seq = 1;
    let items = [];

    function push(message, tone = 'info', durationMs = 4000) {
      const toast = {
        id: seq++,
        message: String(message || ''),
        tone,
        remainingMs: Math.max(500, Number(durationMs) || 4000),
        paused: false
      };
      items.push(toast);
      if (items.length > cap) items = items.slice(items.length - cap);
      return toast;
    }

    function dismiss(id) {
      const before = items.length;
      items = items.filter((t) => t.id !== id);
      return items.length < before;
    }

    function setPaused(id, paused) {
      const t = items.find((x) => x.id === id);
      if (t) t.paused = Boolean(paused);
    }

    function tick(elapsedMs) {
      const expired = [];
      items = items.filter((t) => {
        if (t.paused) return true;
        t.remainingMs -= elapsedMs;
        if (t.remainingMs <= 0) {
          expired.push(t.id);
          return false;
        }
        return true;
      });
      return expired;
    }

    return { push, dismiss, setPaused, tick, list: () => items.slice() };
  }

  return { createToastQueue };
}));
