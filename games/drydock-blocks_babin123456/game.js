(() => {
  const canvas = document.getElementById('dock-canvas');
  const ctx = canvas.getContext('2d');
  const VESSELS = Array.from({ length: 12 }, (_, i) => ({
    target: [2, 1, 1, 1, 2, 2].map((v, idx) => ((v + i + idx) % 3) + 1)
  }));
  const state = { idx: 0, blocks: [1, 1, 1, 1, 1, 1], water: 100 };
  const el = {
    vesselVal: document.getElementById('vessel-val'), waterVal: document.getElementById('water-val'), trimVal: document.getElementById('trim-val'),
    blockList: document.getElementById('block-list'), btnPump: document.getElementById('btn-pump'),
    btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function calcErr() {
    const t = VESSELS[state.idx].target;
    return state.blocks.reduce((acc, v, i) => acc + Math.abs(v - t[i]), 0);
  }

  function renderBlocks() {
    el.blockList.innerHTML = '';
    state.blocks.forEach((v, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.textContent = `B${i + 1}: H${v}`;
      btn.addEventListener('click', () => {
        state.blocks[i] = (state.blocks[i] % 3) + 1;
        renderBlocks();
        updateHUD();
      });
      el.blockList.appendChild(btn);
    });
  }

  function loadVessel(i) {
    state.idx = i; state.blocks = [1, 1, 1, 1, 1, 1]; state.water = 100;
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Match crib heights to vessel ${i + 1} keel profile, then pump dry.`;
    renderBlocks(); updateHUD();
  }

  function updateHUD() {
    el.vesselVal.textContent = `${state.idx + 1} / ${VESSELS.length}`;
    el.waterVal.textContent = `${state.water}%`;
    el.trimVal.textContent = `${calcErr() * 12}%`;
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Water
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fillRect(0, 420 - state.water * 2.5, canvas.width, state.water * 2.5);

    // Target hull keel
    const t = VESSELS[state.idx].target;
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(80, 140); ctx.lineTo(640, 140);
    for (let i = 5; i >= 0; i--) ctx.lineTo(130 + i * 90, 290 - t[i] * 22);
    ctx.closePath(); ctx.fill();

    // Crib blocks
    state.blocks.forEach((h, i) => {
      ctx.fillStyle = h === t[i] ? '#22c55e' : '#f59e0b';
      ctx.fillRect(115 + i * 90, 390 - h * 22, 34, h * 22);
    });
    requestAnimationFrame(draw);
  }

  el.btnPump.addEventListener('click', () => {
    state.water = 0;
    updateHUD();
    if (calcErr() === 0) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = 'Vessel settled cleanly on all crib blocks!';
      el.btnNext.disabled = state.idx >= VESSELS.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = 'Hull list detected! Match all green crib heights.';
    }
  });
  el.btnReset.addEventListener('click', () => loadVessel(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < VESSELS.length - 1) loadVessel(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadVessel(0);
  requestAnimationFrame(draw);
})();
