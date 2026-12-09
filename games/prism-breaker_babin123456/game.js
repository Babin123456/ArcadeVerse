(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  let audioCtx = null;

  function playTone(freq, dur, type = 'sine', vol = 0.06) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const state = {
    px: 280,
    paddleW: 96,
    bx: 280,
    by: 360,
    vx: 210,
    vy: -240,
    score: 0,
    lives: 3,
    wave: 1,
    bricks: [],
    particles: [],
    powerups: [],
    keys: {},
    paused: false,
    last: performance.now()
  };

  const el = {
    score: document.getElementById('score-val'),
    lives: document.getElementById('lives-val'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 130;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, color });
    }
  }

  function buildBricks() {
    state.bricks = [];
    const rows = Math.min(6, 3 + state.wave);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 8; c++) {
        const hp = r === 0 && state.wave > 1 ? 2 : 1;
        state.bricks.push({
          x: 26 + c * 65,
          y: 38 + r * 26,
          w: 58,
          h: 18,
          hp,
          maxHp: hp,
          hue: 260 + r * 24
        });
      }
    }
  }

  function reset() {
    state.px = 280;
    state.paddleW = 96;
    state.bx = 280;
    state.by = 360;
    state.vx = 210;
    state.vy = -240;
    state.score = 0;
    state.lives = 3;
    state.wave = 1;
    state.particles = [];
    state.powerups = [];
    state.paused = false;
    buildBricks();
    el.score.textContent = '0';
    el.lives.textContent = '3';
  }

  function step(dt) {
    if (state.lives <= 0 || state.paused) return;
    if (state.keys.ArrowLeft || state.keys.a || state.keys.A) state.px -= 380 * dt;
    if (state.keys.ArrowRight || state.keys.d || state.keys.D) state.px += 380 * dt;
    const half = state.paddleW / 2;
    state.px = Math.max(half, Math.min(560 - half, state.px));

    state.bx += state.vx * dt;
    state.by += state.vy * dt;
    if (state.bx < 8) { state.bx = 8; state.vx = Math.abs(state.vx); playTone(300, 0.04); }
    if (state.bx > 552) { state.bx = 552; state.vx = -Math.abs(state.vx); playTone(300, 0.04); }
    if (state.by < 8) { state.by = 8; state.vy = Math.abs(state.vy); playTone(300, 0.04); }

    if (state.by > 398 && state.by < 420 && Math.abs(state.bx - state.px) < half + 6 && state.vy > 0) {
      state.vy = -Math.abs(state.vy);
      state.vx += (state.bx - state.px) * 3.8;
      playTone(480, 0.06, 'triangle');
    }

    if (state.by > 450) {
      state.lives -= 1;
      el.lives.textContent = String(state.lives);
      playTone(160, 0.2, 'sawtooth');
      state.bx = state.px;
      state.by = 360;
      state.vy = -240;
    }

    for (let i = state.bricks.length - 1; i >= 0; i--) {
      const b = state.bricks[i];
      if (b.hp > 0 && state.bx > b.x - 6 && state.bx < b.x + b.w + 6 && state.by > b.y - 6 && state.by < b.y + b.h + 6) {
        b.hp -= 1;
        state.vy *= -1;
        state.score += b.hp === 0 ? 15 : 5;
        el.score.textContent = String(state.score);
        spawnParticles(b.x + b.w / 2, b.y + b.h / 2, `hsl(${b.hue}, 80%, 65%)`, 12);
        playTone(620 + b.hue * 0.5, 0.07);
        if (b.hp === 0 && Math.random() < 0.18) {
          state.powerups.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vy: 130 });
        }
      }
    }

    for (let i = state.powerups.length - 1; i >= 0; i--) {
      const p = state.powerups[i];
      p.y += p.vy * dt;
      if (p.y > 400 && p.y < 424 && Math.abs(p.x - state.px) < half + 10) {
        state.paddleW = Math.min(148, state.paddleW + 16);
        state.score += 25;
        el.score.textContent = String(state.score);
        playTone(880, 0.1, 'triangle');
        state.powerups.splice(i, 1);
      } else if (p.y > 460) {
        state.powerups.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    if (state.bricks.every((b) => b.hp <= 0)) {
      state.wave += 1;
      state.vy *= 1.06;
      buildBricks();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.bricks.forEach((b) => {
      if (b.hp <= 0) return;
      ctx.fillStyle = `hsl(${b.hue}, 80%, ${b.hp > 1 ? 45 : 60}%)`;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      if (b.hp > 1) {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      }
    });

    state.powerups.forEach((p) => {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    state.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life / 0.45);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(state.px - state.paddleW / 2, 408, state.paddleW, 12);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(state.bx, state.by, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`WAVE ${state.wave}`, 12, 22);

    if (state.lives <= 0) {
      ctx.fillStyle = 'rgba(2,6,23,0.78)';
      ctx.fillRect(0, 175, 560, 90);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 24px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER — Press R', 280, 228);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt);
    draw();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const half = state.paddleW / 2;
    state.px = Math.max(half, Math.min(560 - half, ((e.clientX - r.left) / r.width) * 560));
  });
  window.addEventListener('keydown', (e) => {
    state.keys[e.key] = true;
    if (e.key === 'r' || e.key === 'R') reset();
  });
  window.addEventListener('keyup', (e) => { state.keys[e.key] = false; });
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });

  buildBricks();
  requestAnimationFrame(loop);
})();
