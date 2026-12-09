(() => {
  const STORAGE_KEY = 'av_word_scramble_best';
  const WORDS = [
    'ARCADE', 'VECTOR', 'PIXEL', 'CANVAS', 'BINARY', 'CIPHER', 'PRISM', 'ORBIT',
    'SIGNAL', 'MATRIX', 'PUZZLE', 'SPRITE', 'SHADER', 'KERNEL', 'SOCKET', 'BUFFER',
    'SYNTAX', 'ROUTER', 'MODULE', 'RENDER', 'CURSOR', 'WIDGET', 'TOGGLE', 'STREAM'
  ];
  let current = '';
  let streak = 0;
  let best = 0;
  let audioCtx = null;

  try { best = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) {}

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
    word: document.getElementById('scrambled-word'),
    form: document.getElementById('word-form'),
    input: document.getElementById('word-input'),
    streak: document.getElementById('streak-val'),
    banner: document.getElementById('status-banner'),
    btnSkip: document.getElementById('btn-skip'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function nextWord() {
    current = WORDS[Math.floor(Math.random() * WORDS.length)];
    let shuffled = current.split('').sort(() => Math.random() - 0.5).join('');
    if (shuffled === current) shuffled = current.split('').reverse().join('');
    el.word.textContent = shuffled;
    el.input.value = '';
    el.input.focus();
  }

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const guess = el.input.value.trim().toUpperCase();
    if (guess === current) {
      streak += 1;
      if (streak > best) {
        best = streak;
        try { localStorage.setItem(STORAGE_KEY, String(best)); } catch (_) {}
      }
      el.streak.textContent = String(streak);
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Correct! (${current}) — Best streak: ${best}`;
      playTone(760, 0.1, 'triangle');
      nextWord();
    } else {
      streak = 0;
      el.streak.textContent = '0';
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `Not quite — starts with "${current[0]}"`;
      playTone(180, 0.15, 'sawtooth');
    }
  });

  el.btnSkip.addEventListener('click', () => {
    streak = 0;
    el.streak.textContent = '0';
    el.banner.className = 'status-banner';
    el.banner.textContent = `Skipped (${current}). Try the next word!`;
    nextWord();
  });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  nextWord();
})();
