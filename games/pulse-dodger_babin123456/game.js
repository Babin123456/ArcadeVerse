(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const LANES = [90, 210, 330];
  const state = { lane: 1, score: 0, best: 0, speed: 220, items: [], spawnT: 0, over: false, last: performance.now() };
  const el = {
    score: document.getElementById('score-val'), best: document.getElementById('best-val'),
    btnLeft: document.getElementById('btn-left'), btnRight: document.getElementById('btn-right'),
    btnReset: document.getElementById('btn-reset'), btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'), helpModal: document.getElementById('help-modal')
  };

  function reset() {
    state.lane = 1; state.score = 0; state.speed = 220; state.items = []; state.spawnT = 0; state.over = false;
    el.score.textContent = '0';
  }

  function move(dir) {
    if (state.over) return;
    state.lane = Math.max(0, Math.min(2, state.lane + dir));
  }

  function step(dt) {
    if (state.over) return;
    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      state.spawnT = Math.max(0.32, 0.85 - state.score * 0.004);
      state.items.push({ lane: Math.floor(Math.random() * 3), y: -24, orb: Math.random() < 0.3 });
    }
    state.speed = 220 + state.score * 2.5;
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.y += state.speed * dt;
      if (it.lane === state.lane && Math.abs(it.y - 455) < 26) {
        if (it.orb) { state.score += 10; state.items.splice(i, 1); }
        else { state.over = true; state.best = Math.max(state.best, state.score); el.best.textContent = String(state.best); }
      } else if (it.y > 540) {
        if (!it.orb) state.score += 1;
        state.items.splice(i, 1);
      }
    }
    el.score.textContent = String(state.score);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
    [150, 270].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); });
    state.items.forEach((it) => {
      ctx.fillStyle = it.orb ? '#38bdf8' : '#ef4444';
      ctx.beginPath(); ctx.arc(LANES[it.lane], it.y, it.orb ? 12 : 18, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = state.over ? '#64748b' : '#22c55e';
    ctx.fillRect(LANES[state.lane] - 18, 440, 36, 36);
    if (state.over) {
      ctx.fillStyle = 'rgba(2,6,23,0.75)'; ctx.fillRect(0, 200, 420, 110);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 24px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('GAME OVER — Press R', 210, 262);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt); draw();
    requestAnimationFrame(loop);
  }

  el.btnLeft.addEventListener('click', () => move(-1));
  el.btnRight.addEventListener('click', () => move(1));
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1);
    if (e.key === 'r' || e.key === 'R') reset();
  });

  requestAnimationFrame(loop);
})();
