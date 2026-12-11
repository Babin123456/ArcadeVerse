(() => {
  const PATTERNS = Array.from({ length: 10 }, (_, p) =>
    Array.from({ length: 24 }, (_, i) => ((i + p) % 3 === 0 || (i * (p + 1)) % 5 === 0) ? 1 : 0)
  );
  const state = { idx: 0, card: Array(24).fill(0) };
  const el = {
    patVal: document.getElementById('pat-val'), targetGrid: document.getElementById('target-grid'),
    userGrid: document.getElementById('user-grid'), btnWeave: document.getElementById('btn-weave'),
    btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function render() {
    el.patVal.textContent = `${state.idx + 1} / ${PATTERNS.length}`;
    el.targetGrid.innerHTML = '';
    PATTERNS[state.idx].forEach((v) => {
      const d = document.createElement('div');
      d.className = `hole${v ? ' punched' : ''}`;
      el.targetGrid.appendChild(d);
    });
    el.userGrid.innerHTML = '';
    state.card.forEach((v, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `hole${v ? ' punched' : ''}`;
      b.setAttribute('aria-pressed', String(Boolean(v)));
      b.addEventListener('click', () => { state.card[i] = 1 - state.card[i]; render(); });
      el.userGrid.appendChild(b);
    });
  }

  function loadPattern(i) {
    state.idx = i; state.card = Array(24).fill(0);
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = 'Punch holes in your card to match the target brocade.';
    render();
  }

  el.btnWeave.addEventListener('click', () => {
    const match = state.card.every((v, i) => v === PATTERNS[state.idx][i]);
    if (match) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Brocade woven cleanly!';
      el.btnNext.disabled = state.idx >= PATTERNS.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = 'Card mismatch — check punched holes.';
    }
  });
  el.btnReset.addEventListener('click', () => loadPattern(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < PATTERNS.length - 1) loadPattern(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadPattern(0);
})();
