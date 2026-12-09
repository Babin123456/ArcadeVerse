(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const state = { angle: 0, gateAngle: Math.PI * 0.7, speed: 2.2, score: 0, best: 0, last: performance.now() };
  const el = {
    score: document.getElementById('score-val'), best: document.getElementById('best-val'),
    btnSnap: document.getElementById('btn-snap'), btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function reset() { state.score = 0; state.speed = 2.2; state.gateAngle = Math.random() * Math.PI * 2; el.score.textContent = '0'; }

  function snap() {
    let diff = Math.abs(state.angle - state.gateAngle) % (Math.PI * 2);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff < 0.38) {
      state.score += 1; state.speed = Math.min(5.5, state.speed + 0.15);
      state.gateAngle = (state.angle + 1.4 + Math.random() * 3.2) % (Math.PI * 2);
      state.best = Math.max(state.best, state.score);
      el.score.textContent = String(state.score); el.best.textContent = String(state.best);
    } else {
      reset();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    state.angle = (state.angle + state.speed * dt) % (Math.PI * 2);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = 230, cy = 230, r = 150;
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r, state.gateAngle - 0.35, state.gateAngle + 0.35); ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.arc(cx + Math.cos(state.angle) * r, cy + Math.sin(state.angle) * r, 10, 0, Math.PI * 2); ctx.fill();
    requestAnimationFrame(loop);
  }

  el.btnSnap.addEventListener('click', snap);
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); snap(); }
    if (e.key === 'r' || e.key === 'R') reset();
  });
  requestAnimationFrame(loop);
})();
