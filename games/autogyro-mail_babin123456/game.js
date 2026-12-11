(() => {
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  let audioCtx = null;

  function playTone(freq, dur = 0.08, type = 'sine', vol = 0.05) {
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

  const ROUTES = Array.from({ length: 12 }, (_, i) => ({
    wind: (i % 2 === 0 ? 1 : -1) * (4 + i * 1.5),
    padX: 480 + ((i * 37) % 210),
    padY: 360 - ((i * 23) % 90)
  }));

  const state = {
    routeIdx: 0,
    x: 90,
    y: 350,
    vx: 0,
    vy: 0,
    rpm: 0,
    throttle: 0,
    pitch: 0,
    score: 0,
    parcels: [],
    particles: [],
    delivered: false,
    paused: false,
    last: performance.now()
  };

  const el = {
    routeVal: document.getElementById('route-val'),
    rpmVal: document.getElementById('rpm-val'),
    spdVal: document.getElementById('spd-val'),
    windVal: document.getElementById('wind-val'),
    scoreVal: document.getElementById('score-val'),
    thrSlider: document.getElementById('throttle-slider'),
    pitchSlider: document.getElementById('pitch-slider'),
    thrReadout: document.getElementById('thr-readout'),
    pitchReadout: document.getElementById('pitch-readout'),
    btnPrerotate: document.getElementById('btn-prerotate'),
    btnDrop: document.getElementById('btn-drop'),
    btnReset: document.getElementById('btn-reset'),
    btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'),
    helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadRoute(idx) {
    state.routeIdx = idx;
    state.x = 90;
    state.y = 350;
    state.vx = 0;
    state.vy = 0;
    state.rpm = 0;
    state.throttle = 0;
    state.pitch = 0;
    state.parcels = [];
    state.particles = [];
    state.delivered = false;
    el.thrSlider.value = '0';
    el.pitchSlider.value = '0';
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Route ${idx + 1}: Pre-rotate above 220 RPM, take off, and drop mail on the pad.`;
    updateHUD();
  }

  function updateHUD() {
    const r = ROUTES[state.routeIdx];
    el.routeVal.textContent = `${state.routeIdx + 1} / ${ROUTES.length}`;
    el.rpmVal.textContent = `${Math.round(state.rpm)}`;
    el.spdVal.textContent = `${Math.round(state.vx * 0.6)} kt`;
    el.windVal.textContent = `${r.wind >= 0 ? '+' : ''}${r.wind.toFixed(1)} kt`;
    el.scoreVal.textContent = `${state.score}`;
    el.thrReadout.textContent = `${state.throttle}`;
    el.pitchReadout.textContent = `${state.pitch}`;
  }

  function preRotate() {
    if (state.paused) return;
    state.rpm = Math.min(340, state.rpm + 55);
    playTone(220 + state.rpm * 0.8, 0.07, 'triangle');
    updateHUD();
  }

  function dropParcel() {
    if (state.paused || state.delivered) return;
    state.parcels.push({ x: state.x, y: state.y + 12, vx: state.vx, vy: 20 });
    playTone(520, 0.08);
  }

  function step(dt) {
    if (state.paused) return;
    const r = ROUTES[state.routeIdx];
    const thrust = (state.throttle / 100) * 140;
    state.vx += (thrust - state.vx * 0.45 + r.wind * 1.4) * dt;
    if (state.vx > 20) state.rpm = Math.min(360, state.rpm + state.vx * 0.5 * dt);
    else state.rpm = Math.max(0, state.rpm - 12 * dt);

    const lift = (state.rpm / 260) * (1 + state.pitch * 0.03) * 95;
    const gravity = 82;
    state.vy += (gravity - lift) * dt;
    state.x = (state.x + state.vx * dt + canvas.width) % canvas.width;
    state.y = Math.max(30, Math.min(350, state.y + state.vy * dt));
    if (state.y >= 350 && state.vy > 0) state.vy = 0;

    for (let i = state.parcels.length - 1; i >= 0; i--) {
      const p = state.parcels[i];
      p.vx += r.wind * 1.2 * dt;
      p.vy += 190 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y >= r.padY - 6 && Math.abs(p.x - r.padX) < 38) {
        state.delivered = true;
        state.score += 100;
        el.banner.className = 'status-banner ok';
        el.banner.textContent = 'Direct mail drop! +100 pts.';
        el.btnNext.disabled = state.routeIdx >= ROUTES.length - 1;
        playTone(880, 0.16, 'triangle');
        state.parcels.splice(i, 1);
      } else if (p.y > 430) {
        el.banner.className = 'status-banner bad';
        el.banner.textContent = 'Parcel missed the pad — try another drop!';
        playTone(160, 0.2, 'sawtooth');
        state.parcels.splice(i, 1);
      }
    }
    updateHUD();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const r = ROUTES[state.routeIdx];

    // Runway & rooftop pad
    ctx.fillStyle = '#334155';
    ctx.fillRect(20, 366, 180, 74);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(r.padX - 45, r.padY, 90, 440 - r.padY);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(r.padX - 34, r.padY - 4, 68, 6);

    // Parcels
    state.parcels.forEach((p) => {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(p.x - 6, p.y - 6, 12, 12);
    });

    // Autogyro
    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.rotate((state.pitch * Math.PI) / 180);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-16, -6, 32, 12);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, -16);
    ctx.moveTo(-24, -16);
    ctx.lineTo(24, -16);
    ctx.stroke();
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - state.last) / 1000);
    state.last = now;
    step(dt);
    draw();
    requestAnimationFrame(loop);
  }

  el.btnPrerotate.addEventListener('click', preRotate);
  el.btnDrop.addEventListener('click', dropParcel);
  el.thrSlider.addEventListener('input', (e) => { state.throttle = Number(e.target.value); updateHUD(); });
  el.pitchSlider.addEventListener('input', (e) => { state.pitch = Number(e.target.value); updateHUD(); });
  el.btnReset.addEventListener('click', () => loadRoute(state.routeIdx));
  el.btnNext.addEventListener('click', () => { if (state.routeIdx < ROUTES.length - 1) loadRoute(state.routeIdx + 1); });
  el.btnHelp.addEventListener('click', () => { state.paused = true; el.helpModal.classList.remove('hidden'); });
  el.btnCloseHelp.addEventListener('click', () => { state.paused = false; el.helpModal.classList.add('hidden'); });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'p' || e.key === 'P') preRotate();
    if (e.code === 'Space') { e.preventDefault(); dropParcel(); }
    if (e.key === 'r' || e.key === 'R') loadRoute(state.routeIdx);
    if (e.key === 'w' || e.key === 'ArrowUp') { state.throttle = Math.min(100, state.throttle + 10); el.thrSlider.value = String(state.throttle); }
    if (e.key === 's' || e.key === 'ArrowDown') { state.throttle = Math.max(0, state.throttle - 10); el.thrSlider.value = String(state.throttle); }
    if (e.key === 'a' || e.key === 'ArrowLeft') { state.pitch = Math.max(-15, state.pitch - 2); el.pitchSlider.value = String(state.pitch); }
    if (e.key === 'd' || e.key === 'ArrowRight') { state.pitch = Math.min(15, state.pitch + 2); el.pitchSlider.value = String(state.pitch); }
  });

  loadRoute(0);
  requestAnimationFrame(loop);
})();
