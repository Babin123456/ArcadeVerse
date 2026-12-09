(() => {
  const STORAGE_KEY = 'av_echo_sequence_best';
  const PAD_FREQS = [261.63, 329.63, 392.0, 523.25];
  let seq = [];
  let userIdx = 0;
  let playing = false;
  let best = 0;
  let audioCtx = null;

  try { best = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) {}

  function playTone(freq, dur = 0.18, type = 'sine') {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const pads = Array.from(document.querySelectorAll('.pad'));
  const el = {
    round: document.getElementById('round-val'),
    best: document.getElementById('best-val'),
    banner: document.getElementById('status-banner'),
    btnStart: document.getElementById('btn-start'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  el.best.textContent = String(best);

  function flash(idx) {
    pads[idx].classList.add('lit');
    playTone(PAD_FREQS[idx], 0.2);
    setTimeout(() => pads[idx].classList.remove('lit'), 260);
  }

  function playSeq() {
    playing = true;
    userIdx = 0;
    const stepMs = Math.max(280, 480 - seq.length * 14);
    el.banner.textContent = 'Watch and listen to the sequence...';
    seq.forEach((p, i) => {
      setTimeout(() => {
        flash(p);
        if (i === seq.length - 1) {
          setTimeout(() => {
            playing = false;
            el.banner.textContent = 'Your turn!';
          }, 300);
        }
      }, (i + 1) * stepMs);
    });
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
        if (seq.length > best) {
          best = seq.length;
          el.best.textContent = String(best);
          try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (_) {}
        }
        el.banner.textContent = 'Nice! Next round...';
        setTimeout(nextRound, 520);
      }
    } else {
      playTone(140, 0.3, 'sawtooth');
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
    if (e.code === 'Space' && seq.length === 0) { e.preventDefault(); seq = []; nextRound(); }
  });
})();
