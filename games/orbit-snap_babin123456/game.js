(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const STORAGE_KEY = 'av_orbit_snap_best';
  let audioCtx = null;

  function playTone(freq, dur, type = 'sine', vol = 0.07) {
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

  function loadBest() { try { return Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) { return 0; } }
  function saveBest(v) { try { localStorage.setItem(STORAGE_KEY, String(v)); } catch (_) {} }

  const state = {
    angle: 0,
    gateAngle: Math.PI * 0.7,
    speed: 2.2,
    dir: 1,
    score: 0,
    best: loadBest(),
    streak: 0,
    particles: [],
    trail: [],
    ringFlash: 0,
    paused: false,
    last: performance.now()
  };

  const el = {
    score: document.getElementById('score-val'),
    best: document.getElementById('best-val'),
    btnSnap: document.getElementById('btn-snap'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  el.best.textContent = String(state.best);

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 140;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, color });
    }
  }

  function reset() {
    state.score = 0;
    state.streak = 0;
    state.speed = 2.2;
    state.dir = 1;
    state.gateAngle = Math.random() * Math.PI * 2;
    state.particles = [];
    state.trail = [];
    el.score.textContent = '0';
    playTone(300, 0.08, 'triangle');
  }

  function snap() {
    if (state.paused) return;
    let diff = Math.abs(state.angle - state.gateAngle) % (Math.PI * 2);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    const cx = 230, cy = 230, r = 150;
    const sx = cx + Math.cos(state.angle) * r;
    const sy = cy + Math.sin(state.angle) * r;

    if (diff < 0.38) {
      const perfect = diff < 0.14;
      state.streak += 1;
      state.score += perfect ? 2 : 1;
      state.speed = Math.min(5.6, state.speed + 0.14);
      if (state.score % 5 === 0) state.dir *= -1;
      state.gateAngle = (state.angle + 1.4 + Math.random() * 3.2) % (Math.PI * 2);
      state.ringFlash = 1;
      spawnParticles(sx, sy, perfect ? '#fbbf24' : '#22c55e', 16);
      playTone(perfect ? 880 : 620, 0.1, 'sine');
      if (state.score > state.best) {
        state.best = state.score;
        saveBest(state.best);
        el.best.textContent = String(state.best);
      }
      el.score.textContent = String(state.score);
    } else {
      spawnParticles(sx, sy, '#ef4444', 18);
      playTone(150, 0.22, 'sawtooth');
      reset();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    const cx = 230, cy = 230, r = 150;

    if (!state.paused) {
      state.angle = (state.angle + state.dir * state.speed * dt + Math.PI * 2) % (Math.PI * 2);
      state.trail.push({ x: cx + Math.cos(state.angle) * r, y: cy + Math.sin(state.angle) * r, life: 0.35 });
      if (state.trail.length > 24) state.trail.shift();
      for (let i = state.trail.length - 1; i >= 0; i--) {
        state.trail[i].life -= dt;
        if (state.trail[i].life <= 0) state.trail.splice(i, 1);
      }
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) state.particles.splice(i, 1);
      }
      if (state.ringFlash > 0) state.ringFlash = Math.max(0, state.ringFlash - dt * 3);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Inner & outer decorative rings
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 90, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = state.ringFlash > 0 ? `rgba(34, 197, 94, ${0.3 + state.ringFlash * 0.5})` : '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Gate arc
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, r, state.gateAngle - 0.35, state.gateAngle + 0.35);
    ctx.stroke();

    // Trail
    state.trail.forEach((t) => {
      ctx.globalAlpha = Math.max(0, t.life / 0.35) * 0.45;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(t.x, t.y, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Particles
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / 0.5);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Satellite
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(state.angle) * r, cy + Math.sin(state.angle) * r, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`STREAK ${state.streak}`, cx, cy + 5);

    requestAnimationFrame(loop);
  }

  el.btnSnap.addEventListener('click', snap);
  el.btnReset.addEventListener('click', reset);
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); snap(); }
    if (e.key === 'r' || e.key === 'R') reset();
  });
  requestAnimationFrame(loop);
})();
