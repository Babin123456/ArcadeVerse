(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const state = { px: 280, bx: 280, by: 360, vx: 210, vy: -240, score: 0, lives: 3, bricks: [], keys: {}, last: performance.now() };
  const el = {
    score: document.getElementById('score-val'), lives: document.getElementById('lives-val'),
    btnReset: document.getElementById('btn-reset'), btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'), helpModal: document.getElementById('help-modal')
  };

  function buildBricks() {
    state.bricks = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        state.bricks.push({ x: 26 + c * 65, y: 40 + r * 28, w: 58, h: 18, alive: true, hue: 260 + r * 25 });
      }
    }
  }

  function reset() {
    state.px = 280; state.bx = 280; state.by = 360; state.vx = 210; state.vy = -240;
    state.score = 0; state.lives = 3; buildBricks();
    el.score.textContent = '0'; el.lives.textContent = '3';
  }

  function step(dt) {
    if (state.lives <= 0) return;
    if (state.keys.ArrowLeft || state.keys.a || state.keys.A) state.px -= 360 * dt;
    if (state.keys.ArrowRight || state.keys.d || state.keys.D) state.px += 360 * dt;
    state.px = Math.max(50, Math.min(510, state.px));

    state.bx += state.vx * dt; state.by += state.vy * dt;
    if (state.bx < 8 || state.bx > 552) state.vx *= -1;
    if (state.by < 8) state.vy *= -1;
    if (state.by > 400 && state.by < 420 && Math.abs(state.bx - state.px) < 54 && state.vy > 0) {
      state.vy *= -1;
      state.vx += (state.bx - state.px) * 3.5;
    }
    if (state.by > 450) {
      state.lives -= 1; el.lives.textContent = String(state.lives);
      state.bx = state.px; state.by = 360; state.vy = -240;
    }
    state.bricks.forEach((b) => {
      if (b.alive && state.bx > b.x && state.bx < b.x + b.w && state.by > b.y && state.by < b.y + b.h) {
        b.alive = false; state.vy *= -1; state.score += 10; el.score.textContent = String(state.score);
      }
    });
    if (state.bricks.every((b) => !b.alive)) buildBricks();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.bricks.forEach((b) => {
      if (!b.alive) return;
      ctx.fillStyle = `hsl(${b.hue}, 80%, 60%)`;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    });
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(state.px - 48, 408, 96, 12);
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(state.bx, state.by, 8, 0, Math.PI * 2); ctx.fill();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt); draw();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    state.px = Math.max(50, Math.min(510, ((e.clientX - r.left) / r.width) * 560));
  });
  window.addEventListener('keydown', (e) => { state.keys[e.key] = true; if (e.key === 'r' || e.key === 'R') reset(); });
  window.addEventListener('keyup', (e) => { state.keys[e.key] = false; });
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  buildBricks();
  requestAnimationFrame(loop);
})();
