(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const state = { px: 240, score: 0, lives: 3, drops: [], spawnT: 0, keys: {}, last: performance.now() };
  const el = {
    score: document.getElementById('score-val'), lives: document.getElementById('lives-val'),
    btnReset: document.getElementById('btn-reset'), btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'), helpModal: document.getElementById('help-modal')
  };

  function reset() { state.px = 240; state.score = 0; state.lives = 3; state.drops = []; el.score.textContent = '0'; el.lives.textContent = '3'; }

  function step(dt) {
    if (state.lives <= 0) return;
    if (state.keys.ArrowLeft || state.keys.a || state.keys.A) state.px -= 340 * dt;
    if (state.keys.ArrowRight || state.keys.d || state.keys.D) state.px += 340 * dt;
    state.px = Math.max(40, Math.min(440, state.px));

    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      state.spawnT = 0.55;
      state.drops.push({ x: 24 + Math.random() * 432, y: -15, hazard: Math.random() < 0.3, vy: 180 + state.score * 0.8 });
    }
    for (let i = state.drops.length - 1; i >= 0; i--) {
      const d = state.drops[i];
      d.y += d.vy * dt;
      if (d.y > 410 && d.y < 435 && Math.abs(d.x - state.px) < 42) {
        if (d.hazard) { state.lives -= 1; el.lives.textContent = String(state.lives); }
        else { state.score += 10; el.score.textContent = String(state.score); }
        state.drops.splice(i, 1);
      } else if (d.y > 475) {
        state.drops.splice(i, 1);
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.drops.forEach((d) => {
      ctx.fillStyle = d.hazard ? '#ef4444' : '#22d3ee';
      ctx.beginPath(); ctx.arc(d.x, d.y, 10, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(state.px - 38, 418, 76, 12);
    if (state.lives <= 0) {
      ctx.fillStyle = 'rgba(2,6,23,0.75)'; ctx.fillRect(0, 180, 480, 90);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('GAME OVER — Press R', 240, 232);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt); draw();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.px = Math.max(40, Math.min(440, ((e.clientX - r.left) / r.width) * 480));
  });
  window.addEventListener('keydown', (e) => { state.keys[e.key] = true; if (e.key === 'r' || e.key === 'R') reset(); });
  window.addEventListener('keyup', (e) => { state.keys[e.key] = false; });
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  requestAnimationFrame(loop);
})();
