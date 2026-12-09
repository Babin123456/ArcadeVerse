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
    px: 240,
    score: 0,
    lives: 3,
    combo: 1,
    drops: [],
    particles: [],
    spawnT: 0,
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

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 130;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, color });
    }
  }

  function reset() {
    state.px = 240;
    state.score = 0;
    state.lives = 3;
    state.combo = 1;
    state.drops = [];
    state.particles = [];
    state.paused = false;
    el.score.textContent = '0';
    el.lives.textContent = '3';
  }

  function step(dt) {
    if (state.lives <= 0 || state.paused) return;
    if (state.keys.ArrowLeft || state.keys.a || state.keys.A) state.px -= 360 * dt;
    if (state.keys.ArrowRight || state.keys.d || state.keys.D) state.px += 360 * dt;
    state.px = Math.max(40, Math.min(440, state.px));

    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      state.spawnT = Math.max(0.28, 0.55 - state.score * 0.0005);
      const r = Math.random();
      const kind = r < 0.28 ? 'hazard' : r < 0.36 ? 'gold' : 'core';
      state.drops.push({
        x: 24 + Math.random() * 432,
        y: -15,
        kind,
        vy: 180 + Math.min(260, state.score * 0.6)
      });
    }

    for (let i = state.drops.length - 1; i >= 0; i--) {
      const d = state.drops[i];
      d.y += d.vy * dt;
      if (d.y > 410 && d.y < 435 && Math.abs(d.x - state.px) < 42) {
        if (d.kind === 'hazard') {
          state.lives -= 1;
          state.combo = 1;
          el.lives.textContent = String(state.lives);
          spawnParticles(d.x, 418, '#ef4444', 16);
          playTone(150, 0.2, 'sawtooth');
        } else if (d.kind === 'gold') {
          state.score += 25 * state.combo;
          state.combo = Math.min(5, state.combo + 1);
          el.score.textContent = String(state.score);
          spawnParticles(d.x, 418, '#fbbf24', 16);
          playTone(880, 0.12, 'triangle');
        } else {
          state.score += 10 * state.combo;
          state.combo = Math.min(5, state.combo + 1);
          el.score.textContent = String(state.score);
          spawnParticles(d.x, 418, '#22d3ee', 12);
          playTone(620, 0.08);
        }
        state.drops.splice(i, 1);
      } else if (d.y > 475) {
        if (d.kind !== 'hazard') state.combo = 1;
        state.drops.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.drops.forEach((d) => {
      ctx.fillStyle = d.kind === 'hazard' ? '#ef4444' : d.kind === 'gold' ? '#fbbf24' : '#22d3ee';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.kind === 'gold' ? 12 : 10, 0, Math.PI * 2);
      ctx.fill();
    });

    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / 0.45);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(state.px - 38, 418, 76, 12);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 12px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`COMBO x${state.combo}`, 12, 22);

    if (state.lives <= 0) {
      ctx.fillStyle = 'rgba(2,6,23,0.78)';
      ctx.fillRect(0, 180, 480, 90);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER — Press R', 240, 232);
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
    state.px = Math.max(40, Math.min(440, ((e.clientX - r.left) / r.width) * 480));
  });
  window.addEventListener('keydown', (e) => {
    state.keys[e.key] = true;
    if (e.key === 'r' || e.key === 'R') reset();
  });
  window.addEventListener('keyup', (e) => { state.keys[e.key] = false; });
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });
  requestAnimationFrame(loop);
})();
