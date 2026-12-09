(() => {
  const STORAGE_KEY = 'av_tile_slide_best';
  let tiles = [];
  let moves = 0;
  let best = 0;
  let audioCtx = null;

  try { best = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) {}

  function playTone(freq, dur = 0.05) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const el = {
    board: document.getElementById('board'),
    moves: document.getElementById('moves-val'),
    banner: document.getElementById('status-banner'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function manhattanDistance() {
    let dist = 0;
    for (let i = 0; i < 16; i++) {
      const v = tiles[i];
      if (v === 0) continue;
      const targetIdx = v - 1;
      dist += Math.abs(Math.floor(i / 4) - Math.floor(targetIdx / 4)) + Math.abs((i % 4) - (targetIdx % 4));
    }
    return dist;
  }

  function slide(idx, countMove = true) {
    const empty = tiles.indexOf(0);
    const r1 = Math.floor(idx / 4);
    const c1 = idx % 4;
    const r2 = Math.floor(empty / 4);
    const c2 = empty % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    [tiles[idx], tiles[empty]] = [tiles[empty], tiles[idx]];
    if (countMove) {
      moves += 1;
      playTone(420 + (tiles[empty] % 6) * 40, 0.05);
    }
    render();
  }

  function shuffle() {
    tiles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
    moves = 0;
    for (let i = 0; i < 90; i++) {
      const empty = tiles.indexOf(0);
      const r = Math.floor(empty / 4);
      const c = empty % 4;
      const nbs = [];
      if (r > 0) nbs.push(empty - 4);
      if (r < 3) nbs.push(empty + 4);
      if (c > 0) nbs.push(empty - 1);
      if (c < 3) nbs.push(empty + 1);
      slide(nbs[Math.floor(Math.random() * nbs.length)], false);
    }
    el.banner.className = 'status-banner';
    el.banner.textContent = best > 0 ? `Best: ${best} moves. Arrange 1-15 in order.` : 'Arrange tiles 1 through 15 in order.';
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
    const dist = manhattanDistance();
    if (dist === 0 && moves > 0) {
      if (best === 0 || moves < best) {
        best = moves;
        try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (_) {}
      }
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Solved in ${moves} moves! (Best: ${best})`;
      playTone(880, 0.2);
    }
  }

  window.addEventListener('keydown', (e) => {
    const empty = tiles.indexOf(0);
    const r = Math.floor(empty / 4);
    const c = empty % 4;
    if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && r < 3) slide(empty + 4, true);
    if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && r > 0) slide(empty - 4, true);
    if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && c < 3) slide(empty + 1, true);
    if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && c > 0) slide(empty - 1, true);
    if (e.key === 'r' || e.key === 'R') shuffle();
  });

  el.btnReset.addEventListener('click', shuffle);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  shuffle();
})();
