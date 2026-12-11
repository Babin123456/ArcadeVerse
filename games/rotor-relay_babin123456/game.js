(() => {
  const DISPATCHES = [
    { word: 'ALPHA', key: [3, 1, 2] },
    { word: 'BRAVO', key: [5, 2, 4] },
    { word: 'CHARLIE', key: [7, 3, 1] },
    { word: 'DELTA', key: [2, 6, 3] },
    { word: 'ECHO', key: [4, 5, 2] },
    { word: 'FOXTROT', key: [8, 1, 5] },
    { word: 'GOLF', key: [6, 4, 3] },
    { word: 'HOTEL', key: [9, 2, 6] },
    { word: 'INDIA', key: [1, 7, 4] },
    { word: 'JULIET', key: [5, 8, 2] },
    { word: 'KILO', key: [10, 3, 7] },
    { word: 'LIMA', key: [12, 4, 8] }
  ];

  function encode(word, key) {
    return word.split('').map((ch, i) => {
      const shift = key[i % 3];
      return String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65);
    }).join('');
  }

  function decode(cipher, key) {
    return cipher.split('').map((ch, i) => {
      const shift = key[i % 3];
      return String.fromCharCode(((ch.charCodeAt(0) - 65 - shift + 26) % 26) + 65);
    }).join('');
  }

  const state = { idx: 0, r: [0, 0, 0], cipher: '' };
  const el = {
    dispVal: document.getElementById('disp-val'), keyVal: document.getElementById('key-val'),
    cipherText: document.getElementById('cipher-text'), plainText: document.getElementById('plain-text'),
    r1: document.getElementById('r1-slider'), r2: document.getElementById('r2-slider'), r3: document.getElementById('r3-slider'),
    r1Out: document.getElementById('r1-out'), r2Out: document.getElementById('r2-out'), r3Out: document.getElementById('r3-out'),
    btnCheck: document.getElementById('btn-check'), btnReset: document.getElementById('btn-reset'), btnNext: document.getElementById('btn-next'),
    banner: document.getElementById('status-banner'), helpModal: document.getElementById('help-modal'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help')
  };

  function loadDispatch(i) {
    state.idx = i;
    state.cipher = encode(DISPATCHES[i].word, DISPATCHES[i].key);
    el.btnNext.disabled = true;
    el.banner.className = 'status-banner';
    el.banner.textContent = `Hint: Rotor key is near [${DISPATCHES[i].key.join(', ')}].`;
    updateHUD();
  }

  function updateHUD() {
    el.dispVal.textContent = `${state.idx + 1} / ${DISPATCHES.length}`;
    el.keyVal.textContent = state.r.join(' - ');
    el.cipherText.textContent = state.cipher;
    el.plainText.textContent = decode(state.cipher, state.r);
    el.r1Out.textContent = String(state.r[0]);
    el.r2Out.textContent = String(state.r[1]);
    el.r3Out.textContent = String(state.r[2]);
  }

  [el.r1, el.r2, el.r3].forEach((slider, idx) => {
    slider.addEventListener('input', (e) => {
      state.r[idx] = Number(e.target.value);
      updateHUD();
    });
  });

  el.btnCheck.addEventListener('click', () => {
    if (decode(state.cipher, state.r) === DISPATCHES[state.idx].word) {
      el.banner.className = 'status-banner ok';
      el.banner.textContent = `Dispatch decrypted: ${DISPATCHES[state.idx].word}!`;
      el.btnNext.disabled = state.idx >= DISPATCHES.length - 1;
    } else {
      el.banner.className = 'status-banner bad';
      el.banner.textContent = 'Incorrect rotor alignment — keep tuning.';
    }
  });

  el.btnReset.addEventListener('click', () => loadDispatch(state.idx));
  el.btnNext.addEventListener('click', () => { if (state.idx < DISPATCHES.length - 1) loadDispatch(state.idx + 1); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));

  loadDispatch(0);
})();
