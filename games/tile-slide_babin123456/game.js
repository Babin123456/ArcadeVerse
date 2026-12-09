(() => {
  let tiles = [];
  let moves = 0;
  const el = {
    board: document.getElementById('board'), moves: document.getElementById('moves-val'),
    banner: document.getElementById('status-banner'), btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function slide(idx, countMove = true) {
    const empty = tiles.indexOf(0);
    const r1 = Math.floor(idx / 4), c1 = idx % 4;
    const r2 = Math.floor(empty / 4), c2 = empty % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    [tiles[idx], tiles[empty]] = [tiles[empty], tiles[idx]];
    if (countMove) moves += 1;
    render();
  }

  function shuffle() {
    tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
    moves = 0;
    for (let i = 0; i < 80; i++) {
      const empty = tiles.indexOf(0);
      const r = Math.floor(empty / 4), c = empty % 4;
      const nbs = [];
      if (r > 0) nbs.push(empty - 4);
      if (r < 3) nbs.push(empty + 4);
      if (c > 0) nbs.push(empty - 1);
      if (c < 3) nbs.push(empty + 1);
      slide(nbs[Math.floor(Math.random() * nbs.length)], false);
    }
    el.banner.className = 'status-banner'; el.banner.textContent = 'Arrange tiles 1 through 15 in order.';
    render();
  }

  function render() {
    el.board.innerHTML = '';
    tiles.forEach((v, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tile${v === 0 ? ' empty' : ''}`;
      btn.textContent = v === 0 ? '' : String(v);
      btn.setAttribute('aria-label', v === 0 ? 'Empty slot' : `Tile ${v}`);
      if (v !== 0) btn.addEventListener('click', () => slide(idx, true));
      el.board.appendChild(btn);
    });
    el.moves.textContent = String(moves);
    const solved = tiles.slice(0, 15).every((v, i) => v === i + 1);
    if (solved && moves > 0) {
      el.banner.className = 'status-banner ok'; el.banner.textContent = `Solved in ${moves} moves!`;
    }
  }

  window.addEventListener('keydown', (e) => {
    const empty = tiles.indexOf(0);
    const r = Math.floor(empty / 4), c = empty % 4;
    if (e.key === 'ArrowUp' && r < 3) slide(empty + 4, true);
    if (e.key === 'ArrowDown' && r > 0) slide(empty - 4, true);
    if (e.key === 'ArrowLeft' && c < 3) slide(empty + 1, true);
    if (e.key === 'ArrowRight' && c > 0) slide(empty - 1, true);
    if (e.key === 'r' || e.key === 'R') shuffle();
  });

  el.btnReset.addEventListener('click', shuffle);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  shuffle();
})();
