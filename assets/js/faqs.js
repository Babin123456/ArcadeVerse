/* ArcadeVerse FAQ Support Center Engine */
(function () {
  if (window.__arcadeverseFaqsInit) return;
  window.__arcadeverseFaqsInit = true;

  function initFaqs() {
    const searchInput = document.getElementById("faq-search-input");
    const searchClear = document.getElementById("faq-search-clear");
    const totalCountEl = document.getElementById("faq-total-count");
    const statusEl = document.getElementById("faq-status");
    const emptyEl = document.getElementById("faq-empty");
    const expandAllBtn = document.getElementById("faq-expand-all");
    const collapseAllBtn = document.getElementById("faq-collapse-all");
    const resetSearchBtn = document.getElementById("faq-reset-search");
    const pills = Array.from(document.querySelectorAll(".faq-pill"));
    const cards = Array.from(document.querySelectorAll(".faq-category-card"));
    const items = Array.from(document.querySelectorAll(".faq-item"));

    let activeCategory = "all";
    let query = "";

    // Store original plain text for safe highlighting
    items.forEach((item) => {
      const textEl = item.querySelector(".faq-summary-text");
      if (textEl) item.dataset.origTitle = textEl.textContent || "";
    });

    // Dynamic counts
    const totalQuestions = items.length;
    if (totalCountEl) {
      totalCountEl.textContent = String(totalQuestions);
    }

    const countsByCat = {};
    items.forEach((item) => {
      const cat = item.dataset.category || "";
      countsByCat[cat] = (countsByCat[cat] || 0) + 1;
    });

    pills.forEach((pill) => {
      const cat = pill.dataset.category || "all";
      const badge = pill.querySelector(".faq-pill-count");
      if (badge) {
        badge.textContent = String(cat === "all" ? totalQuestions : (countsByCat[cat] || 0));
      }
    });

    function setHighlightedTitle(el, text, q) {
      while (el.firstChild) el.removeChild(el.firstChild);
      if (!q) {
        el.textContent = text;
        return;
      }
      const lower = text.toLowerCase();
      const idx = lower.indexOf(q);
      if (idx === -1) {
        el.textContent = text;
        return;
      }
      el.appendChild(document.createTextNode(text.slice(0, idx)));
      const mark = document.createElement("mark");
      mark.className = "faq-mark";
      mark.textContent = text.slice(idx, idx + q.length);
      el.appendChild(mark);
      el.appendChild(document.createTextNode(text.slice(idx + q.length)));
    }

    function applyFilter() {
      let visibleCount = 0;

      cards.forEach((card) => {
        const cardCat = card.dataset.category || "";
        const catMatch = activeCategory === "all" || activeCategory === cardCat;
        const cardItems = Array.from(card.querySelectorAll(".faq-item"));
        let cardVisible = 0;

        cardItems.forEach((item) => {
          const textEl = item.querySelector(".faq-summary-text");
          const origTitle = item.dataset.origTitle || "";
          const haystack = (item.textContent || "").toLowerCase() + " " + (item.dataset.keywords || "").toLowerCase();
          const match = catMatch && (!query || haystack.includes(query));
          item.hidden = !match;
          if (textEl) setHighlightedTitle(textEl, origTitle, query);
          if (match) {
            cardVisible++;
            visibleCount++;
          }
        });

        card.hidden = cardVisible === 0;
        const cardCountEl = card.querySelector(".faq-category-count");
        if (cardCountEl) {
          cardCountEl.textContent = cardVisible + (cardVisible === 1 ? " question" : " questions");
        }
      });

      if (emptyEl) emptyEl.classList.toggle("visible", visibleCount === 0);
      if (searchClear) searchClear.classList.toggle("visible", Boolean(query));
      if (statusEl) {
        if (!query && activeCategory === "all") {
          statusEl.textContent = "Showing all " + visibleCount + " questions";
        } else {
          statusEl.textContent = "Showing " + visibleCount + " of " + totalQuestions + " questions";
        }
      }
    }

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        activeCategory = pill.dataset.category || "all";
        pills.forEach((p) => {
          const isActive = p === pill;
          p.classList.toggle("active", isActive);
          p.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        query = searchInput.value.trim().toLowerCase();
        applyFilter();
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          searchInput.value = "";
          query = "";
          applyFilter();
        }
      });
    }

    const clearSearch = () => {
      if (searchInput) searchInput.value = "";
      query = "";
      activeCategory = "all";
      pills.forEach((p) => {
        const isAll = p.dataset.category === "all";
        p.classList.toggle("active", isAll);
        p.setAttribute("aria-pressed", isAll ? "true" : "false");
      });
      applyFilter();
      if (searchInput) searchInput.focus();
    };

    if (searchClear) searchClear.addEventListener("click", clearSearch);
    if (resetSearchBtn) resetSearchBtn.addEventListener("click", clearSearch);

    if (expandAllBtn) {
      expandAllBtn.addEventListener("click", () => {
        items.forEach((item) => {
          if (!item.hidden) item.open = true;
        });
      });
    }

    if (collapseAllBtn) {
      collapseAllBtn.addEventListener("click", () => {
        items.forEach((item) => {
          item.open = false;
        });
      });
    }

    // Smooth single-open accordion behavior on user summary click
    // (does not interfere with Expand All / Collapse All)
    items.forEach((item) => {
      const summary = item.querySelector(".faq-summary");
      if (!summary) return;
      summary.addEventListener("click", () => {
        if (!item.open) {
          items.forEach((other) => {
            if (other !== item && other.open) {
              other.open = false;
            }
          });
        }
      });
    });

    // Copyable anchor links on each question
    document.querySelectorAll(".faq-anchor-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const item = btn.previousElementSibling;
        if (!item || !item.id) return;
        const url = location.origin + location.pathname + "#" + item.id;
        try {
          if (history.replaceState) history.replaceState(null, "", "#" + item.id);
          await navigator.clipboard.writeText(url);
          statusEl.textContent = 'Question link copied.';
        } catch {
          statusEl.textContent = 'Copy unavailable. Copy the question URL from the address bar.';
          window.prompt('Copy this question link', url);
        }
      });
    });

    // Deep-linking helper
    function openHashTarget(hash) {
      if (!hash || hash.length < 2) return;
      const target = document.getElementById(hash.slice(1));
      if (!target || !target.classList.contains("faq-item")) return;
      const cat = target.dataset.category || "all";
      if (activeCategory !== "all" && activeCategory !== cat) {
        activeCategory = "all";
        pills.forEach((p) => {
          const isAll = p.dataset.category === "all";
          p.classList.toggle("active", isAll);
          p.setAttribute("aria-pressed", isAll ? "true" : "false");
        });
      }
      query = "";
      if (searchInput) searchInput.value = "";
      applyFilter();
      target.open = true;
      setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }

    window.addEventListener("hashchange", () => openHashTarget(location.hash));
    if (location.hash) openHashTarget(location.hash);

    applyFilter();
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFaqs);
  } else {
    initFaqs();
  }
})();
