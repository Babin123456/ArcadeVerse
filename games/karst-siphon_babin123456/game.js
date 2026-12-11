(() => {
  const canvas = document.getElementById('cave-canvas');
  const ctx = canvas.getContext('2d');
  const SURVEYS = Array.from({ length: 10 }, (_, i) => ({ targetSpring: i % 3, correctSink: (i * 2) % 3 }));
  const state = { idx: 0, selectedSink: 0, dyeT: 0, pulsing: false };
  const el = {
    survVal: document.getElementById('surv-val'), springVal: document.getElementById('spring-val'),
    sinkList: document.getElementById('sink-list'), btnDye: document.getElementById('btn-dye'),
    btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function renderSinks() {
    el.sinkList.innerHTML = '';
    ['Sinkhole 1', 'Sinkhole 2', 'Sinkhole 3'].forEach((name, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${state.selectedSink === i ? 'primary' : 'secondary'}`;
      btn.textContent = name;
      btn.addEventListener('click', () => { state.selectedSink = i; renderSinks(); });
      el.sinkList.appendChild(btn);
    });
  }

  function loadSurvey(i) {
    state.idx = i; state.pulsing = false; state.dyeT = 0;
    el.btnNext.disabled = true;
    el.survVal.textContent = `${i + 1} / ${SURVEYS.length}`;
    el.springVal.textContent = `Spring ${['A', 'B', 'C'][SURVEYS[i].targetSpring]}`;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Trace dye to ${el.springVal.textContent}.`;
    renderSinks();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sY = [100, 210, 320];
    ctx.strokeStyle = '#1e3f37'; ctx.lineWidth = 10;
    sY.forEach((y, i) => {
      ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(640, sY[(i + 1) % 3]); ctx.stroke();
    });
    if (state.pulsing) {
      state.dyeT = Math.min(1, state.dyeT + 0.03);
      const y0 = sY[state.selectedSink];
      const y1 = sY[(state.selectedSink + 1) % 3];
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(80 + state.dyeT * 560, y0 + (y1 - y0) * state.dyeT, 9, 0, Math.PI * 2); ctx.fill();
      if (state.dyeT >= 1) {
        state.pulsing = false;
        if (state.selectedSink === SURVEYS[state.idx].correctSink) {
          el.banner.className = 'status-banner ok'; el.banner.textContent = 'Dye emerged at target spring!';
          el.btnNext.disabled = state.idx >= SURVEYS.length - 1;
        } else {
          el.banner.className = 'status-banner bad'; el.banner.textContent = 'Dye emerged at wrong spring — try another sinkhole.';
        }
      }
    }
    requestAnimationFrame(draw);
  }

  el.btnDye.addEventListener('click', () => { state.dyeT = 0; state.pulsing = true; });
  el.btnReset.addEventListener('click', () => loadSurvey(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < SURVEYS.length - 1) loadSurvey(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadSurvey(0);
  requestAnimationFrame(draw);
})();
