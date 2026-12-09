(() => {
  const N = 5;
  const STORAGE_KEY = 'av_hex_flip_solved';
  let board = Array(N * N).fill(false);
  let history = [];
  let moves = 0;
  let focusIdx = 12;
  let scrambleSteps = 8;
  let audioCtx = null;

  function playTone(freq, dur) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const el = {
    grid: document.getElementById('grid'),
    moves: document.getElementById('moves-val'),
    lit: document.getElementById('lit-val'),
    banner: document.getElementById('status-banner'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function toggleAt(idx, countMove = true) {
    const r = Math.floor(idx / N);
    const c = idx % N;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
        board[nr * N + nc] = !board[nr * N + nc];
      }
    });
    if (countMove) {
      moves += 1;
      history.push(idx);
      playTone(board[idx] ? 520 : 380, 0.06);
    }
    render();
  }

  function undo() {
    if (history.length === 0) return;
    const last = history.pop();
    toggleAt(last, false);
    moves = Math.max(0, moves - 1);
    playTone(280, 0.06);
    render();
  }

  function newBoard() {
    board = Array(N * N).fill(false);
    history = [];
    moves = 0;
    for (let i = 0; i < scrambleSteps; i++) {
      toggleAt(Math.floor(Math.random() * N * N), false);
    }
    el.banner.className = 'status-banner';
    el.banner.textContent = 'Turn all 25 cells dark to solve the board. (U to undo)';
    render();
  }

  function render() {
    el.grid.innerHTML = '';
    let litCount = 0;
    board.forEach((on, idx) => {
      if (on) litCount += 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cell${on ? ' on' : ''}`;
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', `Cell ${Math.floor(idx / N) + 1},${(idx % N) + 1}`);
      btn.addEventListener('click', () => {
        focusIdx = idx;
        toggleAt(idx, true);
      });
      el.grid.appendChild(btn);
    });
    el.moves.textContent = String(moves);
    el.lit.textContent = String(litCount);
    if (litCount === 0 && moves > 0) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Solved in ${moves} moves!`;
      playTone(880, 0.18);
      try {
        const prev = Number(localStorage.getItem(STORAGE_KEY)) || 0;
        localStorage.setItem(STORAGE_KEY, String(prev + 1));
      } catch (_) {}
    }
  }

  window.addEventListener('keydown', (e) => {
    const r = Math.floor(focusIdx / N);
    const c = focusIdx % N;
    if (e.key === 'ArrowUp' && r > 0) focusIdx -= N;
    else if (e.key === 'ArrowDown' && r < N - 1) focusIdx += N;
    else if (e.key === 'ArrowLeft' && c > 0) focusIdx -= 1;
    else if (e.key === 'ArrowRight' && c < N - 1) focusIdx += 1;
    else if (e.key === 'u' || e.key === 'U') undo();
    else if (e.key === 'r' || e.key === 'R') newBoard();
    else return;
    const cells = el.grid.querySelectorAll('.cell');
    if (cells[focusIdx]) cells[focusIdx].focus();
  });

  el.btnReset.addEventListener('click', newBoard);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  newBoard();
})();
