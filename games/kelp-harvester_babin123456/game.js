(() => {
  const canvas = document.getElementById('kelp-canvas');
  const ctx = canvas.getContext('2d');
  const SHIFTS = Array.from({ length: 10 }, (_, i) => ({ targetKg: 80 + i * 20 }));
  const state = { idx: 0, bx: 360, depth: 1.2, harvested: 0 };
  const el = {
    shiftVal: document.getElementById('shift-val'), harvVal: document.getElementById('harv-val'), depthVal: document.getElementById('depth-val'),
    depthSlider: document.getElementById('depth-slider'), depthOut: document.getElementById('depth-out'),
    btnCut: document.getElementById('btn-cut'), btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadShift(i) {
    state.idx = i; state.harvested = 0; state.bx = 360;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Target: Harvest ${SHIFTS[i].targetKg} kg of kelp canopy.`;
    updateHUD();
  }

  function updateHUD() {
    el.shiftVal.textContent = `${state.idx + 1} / ${SHIFTS.length}`;
    el.harvVal.textContent = `${state.harvested} / ${SHIFTS[state.idx].targetKg} kg`;
    el.depthVal.textContent = `${state.depth.toFixed(1)} m`;
    el.depthOut.textContent = `${state.depth.toFixed(1)}`;
  }

  function harvest() {
    if (state.depth > 1.8) {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = 'Cut too deep! Raise sickle <= 1.8m to protect holdfasts.';
      return;
    }
    state.harvested = Math.min(SHIFTS[state.idx].targetKg, state.harvested + Math.round(state.depth * 20));
    if (state.harvested >= SHIFTS[state.idx].targetKg) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Kelp canopy quota harvested sustainably!';
      el.btnNext.disabled = state.idx >= SHIFTS.length - 1;
    }
    updateHUD();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Ocean & kelp stalks
    ctx.fillStyle = '#064e3b';
    for (let x = 60; x < 700; x += 65) {
      ctx.fillRect(x, 120, 12, 300);
    }
    // Barge & sickle
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(state.bx - 36, 95, 72, 20);
    ctx.strokeStyle = state.depth > 1.8 ? '#ef4444' : '#10b981';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(state.bx, 115); ctx.lineTo(state.bx, 115 + state.depth * 45); ctx.stroke();
    requestAnimationFrame(draw);
  }

  el.depthSlider.addEventListener('input', (e) => { state.depth = Number(e.target.value); updateHUD(); });
  el.btnCut.addEventListener('click', harvest);
  el.btnReset.addEventListener('click', () => loadShift(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < SHIFTS.length - 1) loadShift(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'a' || e.key === 'ArrowLeft') state.bx = Math.max(50, state.bx - 25);
    if (e.key === 'd' || e.key === 'ArrowRight') state.bx = Math.min(670, state.bx + 25);
    if (e.code === 'Space') { e.preventDefault(); harvest(); }
  });

  loadShift(0);
  requestAnimationFrame(draw);
})();
