(() => {
  const canvas = document.getElementById('lehr-canvas');
  const ctx = canvas.getContext('2d');
  const BATCHES = Array.from({ length: 12 }, (_, i) => ({ idealTemp: 470 + (i % 6) * 20, idealBelt: 30 + (i % 4) * 15 }));
  const state = { idx: 0, temp: 510, belt: 50 };
  const el = {
    batchVal: document.getElementById('batch-val'), tempVal: document.getElementById('temp-val'), stressVal: document.getElementById('stress-val'),
    tempSlider: document.getElementById('temp-slider'), beltSlider: document.getElementById('belt-slider'),
    tempOut: document.getElementById('temp-out'), beltOut: document.getElementById('belt-out'),
    btnAnneal: document.getElementById('btn-anneal'), btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function calcStress() {
    const b = BATCHES[state.idx];
    return Math.min(100, Math.round(Math.abs(state.temp - b.idealTemp) * 0.55 + Math.abs(state.belt - b.idealBelt) * 0.65));
  }

  function loadBatch(i) {
    state.idx = i; el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Batch ${i + 1}: Anneal glass to < 25% polariscope stress.`;
    updateHUD();
  }

  function updateHUD() {
    el.batchVal.textContent = `${state.idx + 1} / ${BATCHES.length}`;
    el.tempVal.textContent = `${state.temp} C`;
    el.stressVal.textContent = `${calcStress()}%`;
    el.tempOut.textContent = `${state.temp}`;
    el.beltOut.textContent = `${state.belt}`;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const stress = calcStress();
    const cx = 360, cy = 210;
    ctx.strokeStyle = stress < 25 ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 120, 75, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `hsla(${200 - stress * 2}, 80%, 55%, 0.35)`;
    ctx.fill();
    requestAnimationFrame(draw);
  }

  el.tempSlider.addEventListener('input', (e) => { state.temp = Number(e.target.value); updateHUD(); });
  el.beltSlider.addEventListener('input', (e) => { state.belt = Number(e.target.value); updateHUD(); });
  el.btnAnneal.addEventListener('click', () => {
    const s = calcStress();
    if (s < 25) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Stress-free anneal (${s}% birefringence)!`;
      el.btnNext.disabled = state.idx >= BATCHES.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `High internal stress (${s}%). Adjust soak temp & belt speed.`;
    }
  });
  el.btnReset.addEventListener('click', () => loadBatch(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < BATCHES.length - 1) loadBatch(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadBatch(0);
  requestAnimationFrame(draw);
})();
