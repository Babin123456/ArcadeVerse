(() => {
  const N = 5;
  let board = Array(N * N).fill(false);
  let moves = 0;
  const el = {
    grid: document.getElementById('grid'), moves: document.getElementById('moves-val'),
    lit: document.getElementById('lit-val'), banner: document.getElementById('status-banner'),
    btnReset: document.getElementById('btn-reset'), btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'), helpModal: document.getElementById('help-modal')
  };

  function toggleAt(idx, countMove = true) {
    const r = Math.floor(idx / N), c = idx % N;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([nr, nc]) => {
      if (nr >= 0 && nr < N && nc >= 0 && nc < N) board[nr * N + nc] = !board[nr * N + nc];
    });
    if (countMove) moves += 1;
    render();
  }

  function newBoard() {
    board = Array(N * N).fill(false);
    moves = 0;
    for (let i = 0; i < 8; i++) toggleAt(Math.floor(Math.random() * N * N), false);
    el.banner.className = 'status-banner';
    el.banner.textContent = 'Turn all 25 cells dark to solve the board.';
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
      btn.addEventListener('click', () => toggleAt(idx, true));
      el.grid.appendChild(btn);
    });
    el.moves.textContent = String(moves);
    el.lit.textContent = String(litCount);
    if (litCount === 0) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Solved in ${moves} moves!`;
    }
  }

  el.btnReset.addEventListener('click', newBoard);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') newBoard(); });
  newBoard();
})();
