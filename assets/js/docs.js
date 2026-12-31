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
    const narrow = window.matchMedia('(max-width: 860px)');
    function closeDrawer(restoreFocus = true) {
      if (!sidebar) return;
      const wasOpen = sidebar.classList.contains('open');
      sidebar.classList.remove('open');
      sidebar.inert = narrow.matches;
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
      if (restoreFocus && wasOpen && narrow.matches) mobileMenuBtn.focus({ preventScroll: true });
    }
    closeDrawer(false);
    narrow.addEventListener('change', () => closeDrawer(false));
    mobileMenuBtn?.addEventListener('click', () => {
      if (sidebar.classList.contains('open')) return closeDrawer();
      sidebar.inert = false;
      sidebar.classList.add('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      drawerCloseBtn?.focus({ preventScroll: true });
    });
    drawerCloseBtn?.addEventListener('click', () => closeDrawer());
    document.addEventListener('keydown', event => {
      if (!sidebar?.classList.contains('open') || event.key !== 'Escape') return;
      if (event.defaultPrevented) return;
      event.preventDefault();
      closeDrawer();
    });
    document.addEventListener('focusin', event => {
      if (sidebar?.classList.contains('open') && !sidebar.contains(event.target)
          && event.target !== mobileMenuBtn) closeDrawer(false);
    });
    document.addEventListener('pointerdown', event => {
      if (sidebar?.classList.contains('open') && !sidebar.contains(event.target)
          && !mobileMenuBtn.contains(event.target)) closeDrawer(false);
    });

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
            try {
              if (!document.execCommand("copy")) throw new Error("Copy failed");
            } finally { ta.remove(); }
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
            await navigator.clipboard.writeText(url);
            if (announcer) announcer.textContent = "Section link copied";
          } catch {
            if (announcer) announcer.textContent = "Copy unavailable. Copy the section URL from the address bar.";
            window.prompt("Copy this section link", url);
          }
        });
        h2.appendChild(anchor);
      });
    }

    const tocLinks = Array.from(document.querySelectorAll(".docs-toc-link"));

    // Follow the heading below the sticky header, including after large scroll jumps.
    const links = [...navLinks, ...tocLinks];
    let currentId;
    let pending = false;
    function followSection() {
      pending = false;
      const offset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 2;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > offset) break;
        current = section;
      }
      if (current.id === currentId) return;
      currentId = current.id;
      for (const link of links) {
        const active = link.hash === "#" + currentId;
        link.classList.toggle("active", active);
        if (!active) {
          link.removeAttribute("aria-current");
          continue;
        }
        link.setAttribute("aria-current", "location");
        const panel = link.closest(".docs-sidebar, .docs-toc");
        if (!panel || !link.offsetHeight || panel.matches(":focus-within")) continue;
        // Only move the panel, never the document or the reader's focus.
        const bounds = panel.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < bounds.top || item.bottom > bounds.bottom) {
          panel.scrollTop += item.top - bounds.top - (bounds.height - item.height) / 2;
        }
      }
    }
    function queueUpdate() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(followSection);
    }
    if (sections.length) {
      window.addEventListener("scroll", queueUpdate, { passive: true });
      window.addEventListener("resize", () => {
        currentId = null;
        queueUpdate();
      });
      window.addEventListener("load", queueUpdate);
      queueUpdate();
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
        if (e.key === "Escape" && searchInput.value) {
          e.preventDefault();
          clearSearch();
          searchInput.focus();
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
