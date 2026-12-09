(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const LANES = [90, 210, 330];
  const STORAGE_KEY = 'av_pulse_dodger_best';

  let audioCtx = null;
  function playTone(freq, dur, type = 'sine', vol = 0.08) {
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

  function loadBest() {
    try { return Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) { return 0; }
  }
  function saveBest(val) {
    try { localStorage.setItem(STORAGE_KEY, String(val)); } catch (_) {}
  }

  const state = {
    lane: 1,
    targetX: LANES[1],
    playerX: LANES[1],
    score: 0,
    best: loadBest(),
    combo: 1,
    shield: false,
    speed: 220,
    items: [],
    particles: [],
    spawnT: 0,
    over: false,
    paused: false,
    last: performance.now()
  };

  const el = {
    score: document.getElementById('score-val'),
    best: document.getElementById('best-val'),
    btnLeft: document.getElementById('btn-left'),
    btnRight: document.getElementById('btn-right'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  el.best.textContent = String(state.best);

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 140;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color
      });
    }
  }

  function reset() {
    state.lane = 1;
    state.targetX = LANES[1];
    state.playerX = LANES[1];
    state.score = 0;
    state.combo = 1;
    state.shield = false;
    state.speed = 220;
    state.items = [];
    state.particles = [];
    state.spawnT = 0;
    state.over = false;
    state.paused = false;
    el.score.textContent = '0';
    playTone(440, 0.08, 'triangle');
  }

  function move(dir) {
    if (state.over || state.paused) return;
    const next = Math.max(0, Math.min(2, state.lane + dir));
    if (next !== state.lane) {
      state.lane = next;
      state.targetX = LANES[next];
      playTone(320 + next * 80, 0.05, 'sine', 0.05);
    }
  }

  function step(dt) {
    if (state.over || state.paused) return;
    state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 18);

    state.spawnT -= dt;
    if (state.spawnT <= 0) {
      state.spawnT = Math.max(0.28, 0.85 - state.score * 0.003);
      const r = Math.random();
      const kind = r < 0.28 ? 'orb' : r < 0.34 ? 'shield' : 'hazard';
      state.items.push({ lane: Math.floor(Math.random() * 3), y: -24, kind });
    }

    state.speed = 220 + Math.min(360, state.score * 2.2);

    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      it.y += state.speed * dt;
      const ix = LANES[it.lane];
      if (Math.abs(ix - state.playerX) < 28 && Math.abs(it.y - 455) < 26) {
        if (it.kind === 'orb') {
          state.score += 10 * state.combo;
          state.combo = Math.min(5, state.combo + 1);
          spawnParticles(ix, 455, '#38bdf8', 14);
          playTone(660, 0.09, 'sine');
          state.items.splice(i, 1);
        } else if (it.kind === 'shield') {
          state.shield = true;
          spawnParticles(ix, 455, '#a855f7', 16);
          playTone(880, 0.12, 'triangle');
          state.items.splice(i, 1);
        } else if (state.shield) {
          state.shield = false;
          spawnParticles(ix, 455, '#f59e0b', 18);
          playTone(220, 0.14, 'sawtooth');
          state.items.splice(i, 1);
        } else {
          state.over = true;
          spawnParticles(state.playerX, 455, '#ef4444', 24);
          playTone(130, 0.25, 'sawtooth');
          if (state.score > state.best) {
            state.best = state.score;
            saveBest(state.best);
            el.best.textContent = String(state.best);
          }
        }
      } else if (it.y > 540) {
        if (it.kind === 'hazard') state.score += 1;
        state.items.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    el.score.textContent = String(state.score);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Lane dividers
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    [150, 270].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 520);
      ctx.stroke();
    });

    // Items
    state.items.forEach((it) => {
      const x = LANES[it.lane];
      if (it.kind === 'orb') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(x, it.y, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.kind === 'shield') {
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, it.y, 13, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(x - 16, it.y - 16, 32, 32);
      }
    });

    // Particles
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Player
    if (state.shield) {
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.playerX, 458, 26, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = state.over ? '#64748b' : '#22c55e';
    ctx.fillRect(state.playerX - 18, 440, 36, 36);

    // Combo badge
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(`COMBO x${state.combo}`, 14, 24);

    if (state.over) {
      ctx.fillStyle = 'rgba(2,6,23,0.78)';
      ctx.fillRect(0, 195, 420, 120);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 24px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER — Press R', 210, 262);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt);
    draw();
    requestAnimationFrame(loop);
  }

  el.btnLeft.addEventListener('click', () => move(-1));
  el.btnRight.addEventListener('click', () => move(1));
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1);
    if (e.key === 'r' || e.key === 'R') reset();
  });

  requestAnimationFrame(loop);
})();
