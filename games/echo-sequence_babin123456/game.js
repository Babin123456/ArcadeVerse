(() => {
  let seq = [];
  let userIdx = 0;
  let playing = false;
  let best = 0;
  const pads = Array.from(document.querySelectorAll('.pad'));
  const el = {
    round: document.getElementById('round-val'), best: document.getElementById('best-val'),
    banner: document.getElementById('status-banner'), btnStart: document.getElementById('btn-start'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function flash(idx) {
    pads[idx].classList.add('lit');
    setTimeout(() => pads[idx].classList.remove('lit'), 260);
  }

  function playSeq() {
    playing = true; userIdx = 0;
    el.banner.textContent = 'Watch the sequence...';
    seq.forEach((p, i) => setTimeout(() => {
      flash(p);
      if (i === seq.length - 1) setTimeout(() => { playing = false; el.banner.textContent = 'Your turn!'; }, 320);
    }, (i + 1) * 480));
  }

  function nextRound() {
    seq.push(Math.floor(Math.random() * 4));
    el.round.textContent = String(seq.length);
    playSeq();
  }

  function pressPad(idx) {
    if (playing || seq.length === 0) return;
    flash(idx);
    if (seq[userIdx] === idx) {
      userIdx += 1;
      if (userIdx === seq.length) {
        best = Math.max(best, seq.length); el.best.textContent = String(best);
        setTimeout(nextRound, 500);
      }
    } else {
      el.banner.textContent = `Missed at round ${seq.length}! Press Start to try again.`;
      seq = [];
    }
  }

  pads.forEach((p) => p.addEventListener('click', () => pressPad(Number(p.dataset.pad))));
  el.btnStart.addEventListener('click', () => { seq = []; nextRound(); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (['1', '2', '3', '4'].includes(e.key)) pressPad(Number(e.key) - 1);
  });
})();
