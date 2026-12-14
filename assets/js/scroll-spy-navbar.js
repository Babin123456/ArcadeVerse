(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ScrollSpyNavbar = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function resolveActiveSection(sections, scrollY, offset = 96) {
    if (!Array.isArray(sections) || sections.length === 0) return null;
    const pos = Number(scrollY) + Number(offset);
    let activeId = sections[0].id;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].top <= pos) {
        activeId = sections[i].id;
      }
    }
    return activeId;
  }

  function applyAriaCurrent(links, activeId) {
    if (!Array.isArray(links)) return;
    links.forEach((link) => {
      const target = (link.getAttribute ? link.getAttribute('href') : link.href || '').replace(/^#/, '');
      const isActive = Boolean(activeId && target === activeId);
      if (link.classList) link.classList.toggle('av-nav-active', isActive);
      if (link.setAttribute && link.removeAttribute) {
        if (isActive) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    });
  }

  function attachScrollSpy(navContainer, sectionElements) {
    if (!navContainer || typeof window === 'undefined') return null;
    const links = Array.from(navContainer.querySelectorAll('a[href^="#"]'));
    const sections = Array.from(sectionElements || []);
    const update = () => {
      const rects = sections.map((sec) => ({
        id: sec.id,
        top: sec.getBoundingClientRect().top + (window.scrollY || 0)
      })).sort((a, b) => a.top - b.top);
      const activeId = resolveActiveSection(rects, window.scrollY || 0, 96);
      applyAriaCurrent(links, activeId);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return { update, destroy: () => window.removeEventListener('scroll', update) };
  }

  return { resolveActiveSection, applyAriaCurrent, attachScrollSpy };
}));
