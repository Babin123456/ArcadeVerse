(() => {
  const canvas = document.getElementById('bell-canvas');
  const ctx = canvas.getContext('2d');
  const BELL_FREQS = [261.63, 329.63, 392.0, 523.25];
  const LANE_X = [90, 215, 345, 470];
  let audioCtx = null;

  function playBell(freq, pressure) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const gain = audioCtx.createGain();
      const vol = pressure > 25 ? 0.08 : 0.02;
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);
      gain.connect(audioCtx.destination);
      [1, 2.4, 3.8].forEach((ratio) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, audioCtx.currentTime);
        osc.connect(gain);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.45);
      });
    } catch (_) {}
  }

  const COMPOSITIONS = Array.from({ length: 10 }, (_, i) => ({
    notes: 12 + i * 3,
    speed: 150 + i * 16
  }));

  const state = {
    compIdx: 0,
    pressure: 80,
    score: 0,
    combo: 1,
    notes: [],
    spawned: 0,
    spawnT: 0,
    paused: false,
    last: performance.now()
  };

  const el = {
    chimeVal: document.getElementById('chime-val'),
    pressVal: document.getElementById('press-val'),
    scoreVal: document.getElementById('score-val'),
    comboVal: document.getElementById('combo-val'),
    btnPump: document.getElementById('btn-pump'),
    btnReset: document.getElementById('btn-reset'),
    btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'),
    helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadComp(idx) {
    state.compIdx = idx;
    state.pressure = 85;
    state.notes = [];
    state.spawned = 0;
    state.spawnT = 0.4;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Composition ${idx + 1}: Strike D, F, J, K on the strike line.`;
    updateHUD();
  }

  function updateHUD() {
    el.chimeVal.textContent = `${state.compIdx + 1} / ${COMPOSITIONS.length}`;
    el.pressVal.textContent = `${Math.round(state.pressure)}%`;
    el.scoreVal.textContent = `${state.score}`;
    el.comboVal.textContent = `x${state.combo}`;
  }

  function strikeLane(lane) {
    if (state.paused) return;
    playBell(BELL_FREQS[lane], state.pressure);
    state.pressure = Math.max(0, state.pressure - 4);
    for (let i = 0; i < state.notes.length; i++) {
      const n = state.notes[i];
      if (n.lane === lane && Math.abs(n.y - 370) < 34) {
        const mult = state.pressure > 25 ? state.combo : 1;
        state.score += 20 * mult;
        state.combo = Math.min(4, state.combo + 1);
        state.notes.splice(i, 1);
        updateHUD();
        return;
      }
    }
    state.combo = 1;
    updateHUD();
  }

  function step(dt) {
    if (state.paused) return;
    const comp = COMPOSITIONS[state.compIdx];
    state.pressure = Math.max(0, state.pressure - dt * 4.5);
    state.spawnT -= dt;
    if (state.spawnT <= 0 && state.spawned < comp.notes) {
      state.spawnT = 0.65;
      state.spawned += 1;
      state.notes.push({ lane: Math.floor(Math.random() * 4), y: -15 });
    }
    for (let i = state.notes.length - 1; i >= 0; i--) {
      state.notes[i].y += comp.speed * dt;
      if (state.notes[i].y > 430) {
        state.combo = 1;
        state.notes.splice(i, 1);
      }
    }
    if (state.spawned >= comp.notes && state.notes.length === 0) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Composition complete!';
      el.btnNext.disabled = state.compIdx >= COMPOSITIONS.length - 1;
    }
    updateHUD();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    LANE_X.forEach((x) => {
      ctx.strokeStyle = '#3b2d20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 440);
      ctx.stroke();
    });
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 370);
    ctx.lineTo(540, 370);
    ctx.stroke();

    state.notes.forEach((n) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(LANE_X[n.lane], n.y, 14, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt);
    draw();
    requestAnimationFrame(loop);
  }

  document.querySelectorAll('.lane-btn').forEach((btn) => {
    btn.addEventListener('click', () => strikeLane(Number(btn.dataset.lane)));
  });
  el.btnPump.addEventListener('click', () => { state.pressure = Math.min(100, state.pressure + 25); updateHUD(); });
  el.btnReset.addEventListener('click', () => loadComp(state.compIdx));
  el.btnNext.addEventListener('click', () => { if (state.compIdx < COMPOSITIONS.length - 1) loadComp(state.compIdx + 1); });
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });

  window.addEventListener('keydown', (e) => {
    const map = { d: 0, D: 0, f: 1, F: 1, j: 2, J: 2, k: 3, K: 3 };
    if (e.key in map) strikeLane(map[e.key]);
    if (e.code === 'Space') { e.preventDefault(); state.pressure = Math.min(100, state.pressure + 25); }
    if (e.key === 'r' || e.key === 'R') loadComp(state.compIdx);
  });

  loadComp(0);
  requestAnimationFrame(loop);
})();
