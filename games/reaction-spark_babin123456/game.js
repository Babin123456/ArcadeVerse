(() => {
  const STORAGE_KEY = 'av_reaction_spark_best';
  let phase = 'idle';
  let timer = null;
  let startTime = 0;
  let best = Infinity;
  let history = [];
  let audioCtx = null;

  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    if (saved > 0) best = saved;
  } catch (_) {}

  function playTone(freq, dur = 0.08, type = 'sine') {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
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
    pad: document.getElementById('spark-pad'),
    last: document.getElementById('last-val'),
    best: document.getElementById('best-val'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  if (best < Infinity) el.best.textContent = `${best} ms`;

  function trigger() {
    if (phase === 'idle') {
      phase = 'wait';
      el.pad.className = 'spark-pad wait';
      el.pad.textContent = 'Wait for Green...';
      playTone(300, 0.06);
      timer = setTimeout(() => {
        phase = 'go';
        startTime = performance.now();
        el.pad.className = 'spark-pad go';
        el.pad.textContent = 'TAP NOW!';
        playTone(880, 0.09, 'triangle');
      }, 1200 + Math.random() * 2200);
    } else if (phase === 'wait') {
      clearTimeout(timer);
      phase = 'idle';
      el.pad.className = 'spark-pad idle';
      el.pad.textContent = 'Too Early! Click or Space to Retry';
      playTone(150, 0.2, 'sawtooth');
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - startTime);
      phase = 'idle';
      history.push(ms);
      if (history.length > 5) history.shift();
      const avg = Math.round(history.reduce((a, b) => a + b, 0) / history.length);
      if (ms < best) {
        best = ms;
        try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (_) {}
      }
      el.last.textContent = `${ms} ms`;
      el.best.textContent = `${best} ms`;
      el.pad.className = 'spark-pad idle';
      el.pad.textContent = `${ms} ms (Avg ${avg} ms) — Click or Space`;
      playTone(640, 0.1);
    }
  }

  el.pad.addEventListener('click', trigger);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      trigger();
    }
  });
})();
