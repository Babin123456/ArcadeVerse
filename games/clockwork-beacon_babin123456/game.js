(() => {
  const canvas = document.getElementById('beam-canvas');
  const ctx = canvas.getContext('2d');
  const WATCHES = Array.from({ length: 10 }, (_, i) => ({ targetPeriod: 3.5 + i * 0.6 }));
  const state = { idx: 0, weight: 100, gov: 50, angle: 0, last: performance.now() };
  const el = {
    watchVal: document.getElementById('watch-val'), weightVal: document.getElementById('weight-val'), periodVal: document.getElementById('period-val'),
    govSlider: document.getElementById('gov-slider'), govOut: document.getElementById('gov-out'),
    btnWind: document.getElementById('btn-wind'), btnVerify: document.getElementById('btn-verify'),
    btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function calcPeriod() { return 2.0 + (state.gov / 100) * 8.0; }

  function loadWatch(i) {
    state.idx = i; state.weight = 100;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Target flash period: ${WATCHES[i].targetPeriod.toFixed(1)} s (+/- 0.4 s).`;
    updateHUD();
  }

  function updateHUD() {
    el.watchVal.textContent = `${state.idx + 1} / ${WATCHES.length}`;
    el.weightVal.textContent = `${Math.round(state.weight)}%`;
    el.periodVal.textContent = `${calcPeriod().toFixed(1)} s`;
    el.govOut.textContent = `${state.gov}`;
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    state.weight = Math.max(0, state.weight - dt * 3.2);
    if (state.weight > 0) {
      state.angle = (state.angle + (Math.PI * 2 / calcPeriod()) * dt) % (Math.PI * 2);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = 360, cy = 210;
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 260, state.angle - 0.18, state.angle + 0.18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    updateHUD();
    requestAnimationFrame(loop);
  }

  el.btnWind.addEventListener('click', () => { state.weight = 100; });
  el.govSlider.addEventListener('input', (e) => { state.gov = Number(e.target.value); });
  el.btnVerify.addEventListener('click', () => {
    const err = Math.abs(calcPeriod() - WATCHES[state.idx].targetPeriod);
    if (state.weight > 10 && err <= 0.4) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Beacon flash-code locked for passing ships!';
      el.btnNext.disabled = state.idx >= WATCHES.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `Period ${calcPeriod().toFixed(1)}s vs target ${WATCHES[state.idx].targetPeriod.toFixed(1)}s.`;
    }
  });
  el.btnReset.addEventListener('click', () => loadWatch(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < WATCHES.length - 1) loadWatch(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadWatch(0);
  requestAnimationFrame(loop);
})();
