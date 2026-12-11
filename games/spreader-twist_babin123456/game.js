(() => {
  const canvas = document.getElementById('crane-canvas');
  const ctx = canvas.getContext('2d');
  const BAYS = Array.from({ length: 10 }, (_, i) => ({ targetX: 460 + ((i * 35) % 180) }));
  const state = { idx: 0, tx: 160, hy: 120, cx: 160, cy: 340, locked: false, sway: 0, swayV: 0, last: performance.now() };
  const el = {
    bayVal: document.getElementById('bay-val'), lockVal: document.getElementById('lock-val'), swayVal: document.getElementById('sway-val'),
    btnLeft: document.getElementById('btn-left'), btnRight: document.getElementById('btn-right'),
    btnUp: document.getElementById('btn-up'), btnDown: document.getElementById('btn-down'),
    btnLock: document.getElementById('btn-lock'), btnReset: document.getElementById('btn-reset'),
    btnNext: document.getElementById('btn-next'), banner: document.getElementById('status-banner'),
    helpModal: document.getElementById('help-modal'), btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadBay(i) {
    state.idx = i; state.tx = 160; state.hy = 120; state.cx = 160; state.cy = 340; state.locked = false; state.sway = 0; state.swayV = 0;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = 'Pick up the orange container and place it on the green bay.';
    updateHUD();
  }

  function updateHUD() {
    el.bayVal.textContent = `${state.idx + 1} / ${BAYS.length}`;
    el.lockVal.textContent = state.locked ? 'LOCKED' : 'OPEN';
    el.swayVal.textContent = `${Math.abs(state.sway).toFixed(1)} deg`;
  }

  function moveTrolley(dx) { state.tx = Math.max(80, Math.min(640, state.tx + dx)); state.swayV -= dx * 0.25; }
  function moveHoist(dy) { state.hy = Math.max(70, Math.min(328, state.hy + dy)); }
  function toggleLock() {
    if (!state.locked) {
      if (Math.abs(state.tx - state.cx) < 35 && Math.abs(state.hy - (state.cy - 18)) < 25) state.locked = true;
    } else {
      state.locked = false;
      state.cx = state.tx; state.cy = 340;
      if (Math.abs(state.cx - BAYS[state.idx].targetX) < 35) {
        el.banner.className = 'status-banner ok';
        el.banner.textContent = 'Container stacked cleanly on target bay!';
        el.btnNext.disabled = state.idx >= BAYS.length - 1;
      }
    }
    updateHUD();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    state.swayV += (-state.sway * 4 - state.swayV * 1.6) * dt;
    state.sway += state.swayV * dt;
    if (state.locked) { state.cx = state.tx + state.sway * 2; state.cy = state.hy + 18; }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#334155'; ctx.fillRect(40, 40, 640, 12);
    ctx.fillStyle = '#22c55e'; ctx.fillRect(BAYS[state.idx].targetX - 36, 368, 72, 10);

    // Cable & spreader
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(state.tx, 52); ctx.lineTo(state.tx + state.sway * 2, state.hy); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(state.tx + state.sway * 2 - 32, state.hy - 6, 64, 10);

    // Container
    ctx.fillStyle = '#f97316';
    ctx.fillRect(state.cx - 32, state.cy, 64, 28);

    updateHUD();
    requestAnimationFrame(loop);
  }

  el.btnLeft.addEventListener('click', () => moveTrolley(-25));
  el.btnRight.addEventListener('click', () => moveTrolley(25));
  el.btnUp.addEventListener('click', () => moveHoist(-25));
  el.btnDown.addEventListener('click', () => moveHoist(25));
  el.btnLock.addEventListener('click', toggleLock);
  el.btnReset.addEventListener('click', () => loadBay(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < BAYS.length - 1) loadBay(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'a' || e.key === 'ArrowLeft') moveTrolley(-25);
    if (e.key === 'd' || e.key === 'ArrowRight') moveTrolley(25);
    if (e.key === 'w' || e.key === 'ArrowUp') moveHoist(-25);
    if (e.key === 's' || e.key === 'ArrowDown') moveHoist(25);
    if (e.code === 'Space') { e.preventDefault(); toggleLock(); }
    if (e.key === 'r' || e.key === 'R') loadBay(state.idx);
  });

  loadBay(0);
  requestAnimationFrame(loop);
})();
