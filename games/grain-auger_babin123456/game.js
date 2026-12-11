(() => {
  const canvas = document.getElementById('silo-canvas');
  const ctx = canvas.getContext('2d');
  const SILOS = Array.from({ length: 10 }, (_, i) => ({ startMoist: 17.5 + i * 0.6 }));
  const state = { idx: 0, moist: 17.5, fill: 0, rpm: 60, fan: 50, last: performance.now() };
  const el = {
    siloVal: document.getElementById('silo-val'), moistVal: document.getElementById('moist-val'), fillVal: document.getElementById('fill-val'),
    rpmSlider: document.getElementById('rpm-slider'), fanSlider: document.getElementById('fan-slider'),
    rpmOut: document.getElementById('rpm-out'), fanOut: document.getElementById('fan-out'),
    btnChute: document.getElementById('btn-chute'), btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadSilo(i) {
    state.idx = i; state.moist = SILOS[i].startMoist; state.fill = 0;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = 'Dry grain below 14.0% moisture, then transfer to fill bin.';
    updateHUD();
  }

  function updateHUD() {
    el.siloVal.textContent = `${state.idx + 1} / ${SILOS.length}`;
    el.moistVal.textContent = `${state.moist.toFixed(1)}%`;
    el.fillVal.textContent = `${Math.round(state.fill)}%`;
    el.rpmOut.textContent = `${state.rpm}`;
    el.fanOut.textContent = `${state.fan}`;
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    state.moist = Math.max(10.5, state.moist - (state.fan / 100) * 1.1 * dt);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Silo & Bin
    ctx.strokeStyle = '#78716c'; ctx.lineWidth = 3;
    ctx.strokeRect(100, 100, 180, 260);
    ctx.strokeRect(440, 100, 180, 260);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(442, 358 - state.fill * 2.5, 176, state.fill * 2.5);
    // Auger tube
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(280, 320); ctx.lineTo(440, 130); ctx.stroke();
    updateHUD();
    requestAnimationFrame(loop);
  }

  el.rpmSlider.addEventListener('input', (e) => { state.rpm = Number(e.target.value); });
  el.fanSlider.addEventListener('input', (e) => { state.fan = Number(e.target.value); });
  el.btnChute.addEventListener('click', () => {
    if (state.moist > 14.0) {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `Too wet (${state.moist.toFixed(1)}%)! Dry below 14.0% first.`;
      return;
    }
    state.fill = Math.min(100, state.fill + Math.max(15, state.rpm * 0.4));
    if (state.fill >= 100) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Silo bin filled with dry grain!';
      el.btnNext.disabled = state.idx >= SILOS.length - 1;
    }
  });
  el.btnReset.addEventListener('click', () => loadSilo(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < SILOS.length - 1) loadSilo(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadSilo(0);
  requestAnimationFrame(loop);
})();
