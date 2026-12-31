/* ArcadeVerse Minimal Top Progress Bar Navigation Indicator */
(function () {
  if (window.__arcadeversePageProgressInit) return;
  window.__arcadeversePageProgressInit = true;

  let container = null;
  let resetTimer = null;
  let finishTimer;
  let frame;

  function ensureBar() {
    if (container && document.body.contains(container)) return container;
    container = document.getElementById("av-page-progress");
    if (!container) {
      container = document.createElement("div");
      container.id = "av-page-progress";
      container.className = "av-page-progress";
      container.setAttribute("aria-hidden", "true");
      const bar = document.createElement("div");
      bar.className = "av-page-progress-bar";
      container.appendChild(bar);
      document.body.appendChild(container);
    }
    return container;
  }

  function start() {
    clearTimeout(resetTimer);
    clearTimeout(finishTimer);
    cancelAnimationFrame(frame);
    const el = ensureBar();
    el.classList.remove("is-done");
    el.classList.add("is-active");
    // Force reflow so the bar paints immediately before navigation begins
    void el.offsetWidth;
    el.classList.add("is-loading");
    // Safety fallback so an interrupted navigation never leaves the bar stuck
    resetTimer = setTimeout(complete, 6000);
  }

  function complete() {
    cancelAnimationFrame(frame);
    clearTimeout(finishTimer);
    clearTimeout(resetTimer);
    if (!container) return;
    container.classList.remove("is-loading");
    container.classList.add("is-done");
    resetTimer = setTimeout(() => {
      if (container) {
        container.classList.remove("is-active", "is-done");
      }
    }, 180);
  }

  document.addEventListener(
    "click",
    (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!link) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      const rawHref = link.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || /^(?:mailto:|tel:|javascript:)/i.test(rawHref)) return;
      try {
        const dest = new URL(link.href, location.href);
        if (dest.origin !== location.origin) return;
        if (dest.pathname === location.pathname && dest.search === location.search) return;
        start();
      } catch (_) {}
    },
    true
  );

  // Visible smooth arrival sweep when landing on a new section page
  function arrivalSweep() {
    const el = ensureBar();
    el.classList.remove("is-done", "is-loading");
    el.classList.add("is-active");
    void el.offsetWidth;
    el.classList.add("is-loading");
    setTimeout(complete, 240);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrivalSweep);
  } else {
    arrivalSweep();
  }

  window.addEventListener("pageshow", complete);
  window.addEventListener("pagehide", complete);

  window.triggerPageTransition = (url) => {
    if (!url) return;
    const target = new URL(url, location.href);
    if (target.origin === location.origin &&
        (target.pathname !== location.pathname || target.search !== location.search)) start();
    location.assign(target.href);
  };

  window.ArcadePageProgress = { start, complete };
})();
