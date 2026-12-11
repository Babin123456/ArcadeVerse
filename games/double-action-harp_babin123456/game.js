(() => {
  const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const BASE_FREQ = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
  const ACC = ['b', '', '#'];
  const ETUDES = ['C#', 'Eb', 'F#', 'Ab', 'Bb', 'D#', 'Gb', 'C', 'F#', 'Eb'];
  let audioCtx = null;

  function playString(idx, accIdx) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const semitone = accIdx - 1;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(BASE_FREQ[idx] * Math.pow(2, semitone / 12), audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.4);
    } catch (_) {}
  }

  const state = { idx: 0, score: 0, pedals: [1, 1, 1, 1, 1, 1, 1] };
  const el = {
    etudeVal: document.getElementById('etude-val'), scoreVal: document.getElementById('score-val'),
    targetNote: document.getElementById('target-note'), strings: document.getElementById('strings'),
    pedals: document.getElementById('pedals'), btnReset: document.getElementById('btn-reset'),
    btnNext: document.getElementById('btn-next'), banner: document.getElementById('status-banner'),
    helpModal: document.getElementById('help-modal'), btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function render() {
    el.etudeVal.textContent = `${state.idx + 1} / ${ETUDES.length}`;
    el.scoreVal.textContent = `${state.score}`;
    el.targetNote.textContent = ETUDES[state.idx];

    el.strings.innerHTML = '';
    NOTES.forEach((n, i) => {
      const label = `${n}${ACC[state.pedals[i]]}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'string-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => pluck(i));
      el.strings.appendChild(btn);
    });

    el.pedals.innerHTML = '';
    NOTES.forEach((n, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn secondary';
      btn.textContent = `${n}: ${ACC[state.pedals[i]] || 'Nat'}`;
      btn.addEventListener('click', () => {
        state.pedals[i] = (state.pedals[i] + 1) % 3;
        render();
      });
      el.pedals.appendChild(btn);
    });
  }

  function pluck(i) {
    playString(i, state.pedals[i]);
    const played = `${NOTES[i]}${ACC[state.pedals[i]]}`;
    if (played === ETUDES[state.idx]) {
      state.score += 50;
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Pure tone! ${played} matched.`;
      el.btnNext.disabled = state.idx >= ETUDES.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `Played ${played} — expected ${ETUDES[state.idx]}.`;
    }
    el.scoreVal.textContent = `${state.score}`;
  }

  el.btnReset.addEventListener('click', () => { state.score = 0; state.idx = 0; state.pedals.fill(1); el.btnNext.disabled = true; render(); });
  el.btnNext.addEventListener('click', () => { if (state.idx < ETUDES.length - 1) { state.idx += 1; el.btnNext.disabled = true; render(); } });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  render();
})();
