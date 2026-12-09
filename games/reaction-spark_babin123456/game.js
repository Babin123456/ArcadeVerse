(() => {
  let phase = 'idle';
  let timer = null;
  let startTime = 0;
  let best = Infinity;
  const el = {
    pad: document.getElementById('spark-pad'), last: document.getElementById('last-val'), best: document.getElementById('best-val'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'), helpModal: document.getElementById('help-modal')
  };

  function trigger() {
    if (phase === 'idle') {
      phase = 'wait';
      el.pad.className = 'spark-pad wait';
      el.pad.textContent = 'Wait for Green...';
      timer = setTimeout(() => {
        phase = 'go';
        startTime = performance.now();
        el.pad.className = 'spark-pad go';
        el.pad.textContent = 'TAP NOW!';
      }, 1200 + Math.random() * 2200);
    } else if (phase === 'wait') {
      clearTimeout(timer);
      phase = 'idle';
      el.pad.className = 'spark-pad idle';
      el.pad.textContent = 'Too Early! Click or Space to Retry';
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - startTime);
      phase = 'idle';
      best = Math.min(best, ms);
      el.last.textContent = `${ms} ms`;
      el.best.textContent = `${best} ms`;
      el.pad.className = 'spark-pad idle';
      el.pad.textContent = `${ms} ms — Click or Space to Go Again`;
    }
  }

  el.pad.addEventListener('click', trigger);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); trigger(); }
  });
})();
