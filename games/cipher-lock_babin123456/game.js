(() => {
  const STORAGE_KEY = 'av_cipher_lock_wins';
  let secret = '';
  let tries = 0;
  let over = false;
  let wins = 0;
  let audioCtx = null;

  try { wins = Number(localStorage.getItem(STORAGE_KEY)) || 0; } catch (_) {}

  function playTone(freq, dur, type = 'sine') {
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
    form: document.getElementById('guess-form'),
    input: document.getElementById('guess-input'),
    tries: document.getElementById('tries-val'),
    banner: document.getElementById('status-banner'),
    history: document.getElementById('history'),
    btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function newLock() {
    secret = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
    tries = 0;
    over = false;
    el.history.innerHTML = '';
    el.input.value = '';
    el.input.disabled = false;
    el.tries.textContent = '0 / 8';
    el.banner.className = 'status-banner';
    el.banner.textContent = `Enter a 4-digit code (Wins: ${wins}).`;
    el.input.focus();
  }

  function evaluateGuess(guess, target) {
    let exact = 0;
    let near = 0;
    const sArr = target.split('');
    const gArr = guess.split('');
    for (let i = 0; i < 4; i++) {
      if (gArr[i] === sArr[i]) {
        exact += 1;
        sArr[i] = null;
        gArr[i] = null;
      }
    }
    for (let i = 0; i < 4; i++) {
      if (gArr[i] && sArr.includes(gArr[i])) {
        near += 1;
        sArr[sArr.indexOf(gArr[i])] = null;
      }
    }
    return { exact, near };
  }

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (over) return;
    const g = el.input.value.trim();
    if (!/^\d{4}$/.test(g)) {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = 'Please enter exactly 4 digits (0-9).';
      return;
    }
    tries += 1;
    const { exact, near } = evaluateGuess(g, secret);
    const li = document.createElement('li');
    li.innerHTML = `<span>#${tries} &nbsp; ${g}</span><span>Exact: ${exact} | Near: ${near}</span>`;
    el.history.prepend(li);
    el.tries.textContent = `${tries} / 8`;
    el.input.value = '';

    if (exact === 4) {
      over = true;
      wins += 1;
      try { localStorage.setItem(STORAGE_KEY, String(wins)); } catch (_) {}
      el.input.disabled = true;
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Unlocked in ${tries} attempts! Total wins: ${wins}.`;
      playTone(880, 0.2, 'triangle');
    } else if (tries >= 8) {
      over = true;
      el.input.disabled = true;
      el.banner.className = 'status-banner bad';
      el.banner.textContent = `Locked out! Secret code was ${secret}.`;
      playTone(160, 0.25, 'sawtooth');
    } else {
      playTone(400 + exact * 90, 0.07);
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && document.activeElement !== el.input) newLock();
  });

  el.btnReset.addEventListener('click', newLock);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  newLock();
})();
