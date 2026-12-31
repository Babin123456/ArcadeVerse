/* ArcadeVerse Documentation Interactive Engine (Safe DOM, Zero Dependencies) */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }

    const sidebar = document.getElementById("docs-sidebar");
    const mobileMenuBtn = document.getElementById("docs-mobile-menu-btn");
    const drawerCloseBtn = document.getElementById("docs-drawer-close");
    const searchInput = document.getElementById("docs-search-input");
    const searchClear = document.getElementById("docs-search-clear");
    const searchResults = document.getElementById("docs-search-results");
    const tocList = document.getElementById("docs-toc-list");
    const topBtn = document.getElementById("docs-top-btn");
    const announcer = document.getElementById("docs-announcer");

    const sections = Array.from(document.querySelectorAll(".docs-section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".docs-nav-link"));

    // 1. Mobile drawer open/close
    const closeDrawer = () => {
      if (!sidebar) return;
      sidebar.classList.remove("open");
      if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
    };
    const openDrawer = () => {
      if (!sidebar) return;
      sidebar.classList.add("open");
      if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "true");
    };
    if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", openDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", closeDrawer);

    // 2. Collapsible sidebar groups
    document.querySelectorAll(".docs-nav-group-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.closest(".docs-nav-group");
        if (!group) return;
        const collapsed = group.classList.toggle("collapsed");
        btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      });
    });

    // 3. Copy buttons for code blocks
    document.querySelectorAll(".docs-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const block = btn.closest(".docs-code-block");
        const code = block ? block.querySelector("code") : null;
        if (!code) return;
        const text = code.textContent || "";
        const orig = btn.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "absolute";
            ta.style.left = "-9999px";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          btn.textContent = "Copied";
          if (announcer) announcer.textContent = "Code copied to clipboard";
        } catch (_) {
          btn.textContent = "Failed";
        }
        setTimeout(() => { btn.textContent = orig; }, 1600);
      });
    });

    // 4. Right-sidebar "On this page" TOC + heading anchor buttons
    if (tocList) {
      sections.forEach((sec) => {
        const h2 = sec.querySelector("h2");
        if (!h2) return;
        const label = h2.textContent.replace("#", "").trim();
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = "#" + sec.id;
        a.className = "docs-toc-link";
        a.textContent = label;
        li.appendChild(a);
        tocList.appendChild(li);

        const anchor = document.createElement("button");
        anchor.type = "button";
        anchor.className = "docs-anchor-btn";
        anchor.title = "Copy link to section";
        anchor.setAttribute("aria-label", "Copy link to " + label);
        anchor.textContent = "#";
        anchor.addEventListener("click", async () => {
          const url = location.origin + location.pathname + "#" + sec.id;
          history.replaceState(null, "", "#" + sec.id);
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(url);
            }
          } catch (_) {}
          if (announcer) announcer.textContent = "Section link copied";
        });
        h2.appendChild(anchor);
      });
    }

    const tocLinks = Array.from(document.querySelectorAll(".docs-toc-link"));

    // 5. Scroll-spy via IntersectionObserver
    const setActive = (id) => {
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
      tocLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    };

    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver(
        (entries) => {
          const vis = entries.find((e) => e.isIntersecting);
          if (vis) setActive(vis.target.id);
        },
        { rootMargin: "-18% 0px -65% 0px" }
      );
      sections.forEach((sec) => io.observe(sec));
    }

    // Close mobile drawer when a nav link is selected
    navLinks.forEach((a) => {
      a.addEventListener("click", () => {
        closeDrawer();
      });
    });

    // 6. Back to top
    if (topBtn) {
      topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // 7. Safe DOM-based client-side search (no innerHTML injection)
    const searchIndex = sections.map((sec) => {
      const h2 = sec.querySelector("h2");
      const title = h2 ? h2.textContent.replace("#", "").trim() : sec.id;
      const body = (sec.textContent || "").toLowerCase();
      return { id: sec.id, title, titleLower: title.toLowerCase(), body };
    });

    const clearSearch = () => {
      if (!searchInput || !searchResults || !searchClear) return;
      searchInput.value = "";
      searchClear.classList.remove("visible");
      searchResults.classList.remove("visible");
      while (searchResults.firstChild) searchResults.removeChild(searchResults.firstChild);
    };

    const renderResults = (query) => {
      if (!searchResults || !searchClear) return;
      const q = query.trim().toLowerCase();
      while (searchResults.firstChild) searchResults.removeChild(searchResults.firstChild);

      if (!q) {
        searchClear.classList.remove("visible");
        searchResults.classList.remove("visible");
        return;
      }

      searchClear.classList.add("visible");
      searchResults.classList.add("visible");

      const matches = searchIndex.filter((item) => item.titleLower.includes(q) || item.body.includes(q));
      if (!matches.length) {
        const empty = document.createElement("div");
        empty.className = "docs-search-empty";
        empty.textContent = "No matching sections found.";
        searchResults.appendChild(empty);
        if (announcer) announcer.textContent = "No matching documentation sections found";
        return;
      }

      matches.slice(0, 12).forEach((item) => {
        const a = document.createElement("a");
        a.href = "#" + item.id;
        a.className = "docs-search-item";

        const idx = item.titleLower.indexOf(q);
        if (idx >= 0) {
          a.appendChild(document.createTextNode(item.title.slice(0, idx)));
          const mark = document.createElement("mark");
          mark.textContent = item.title.slice(idx, idx + q.length);
          a.appendChild(mark);
          a.appendChild(document.createTextNode(item.title.slice(idx + q.length)));
        } else {
          a.textContent = item.title;
        }
        a.addEventListener("click", () => {
          closeDrawer();
          clearSearch();
        });
        searchResults.appendChild(a);
      });
      if (announcer) announcer.textContent = matches.length + " matching section(s) found";
    };

    if (searchInput) {
      searchInput.addEventListener("input", (e) => renderResults(e.target.value));
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          clearSearch();
          searchInput.blur();
        }
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        clearSearch();
        if (searchInput) searchInput.focus();
      });
    }
  });
})();
