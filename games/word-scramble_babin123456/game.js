(() => {
  const WORDS = ['ARCADE', 'VECTOR', 'PIXEL', 'CANVAS', 'BINARY', 'CIPHER', 'PRISM', 'ORBIT', 'SIGNAL', 'MATRIX', 'PUZZLE', 'SPRITE'];
  let current = '';
  let streak = 0;
  const el = {
    word: document.getElementById('scrambled-word'), form: document.getElementById('word-form'),
    input: document.getElementById('word-input'), streak: document.getElementById('streak-val'),
    banner: document.getElementById('status-banner'), btnSkip: document.getElementById('btn-skip'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function nextWord() {
    current = WORDS[Math.floor(Math.random() * WORDS.length)];
    const shuffled = current.split('').sort(() => Math.random() - 0.5).join('');
    el.word.textContent = shuffled === current ? current.split('').reverse().join('') : shuffled;
    el.input.value = '';
  }

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const guess = el.input.value.trim().toUpperCase();
    if (guess === current) {
      streak += 1; el.streak.textContent = String(streak);
      el.banner.className = 'status-banner ok'; el.banner.textContent = `Correct! (${current})`;
      nextWord();
    } else {
      streak = 0; el.streak.textContent = '0';
      el.banner.className = 'status-banner bad'; el.banner.textContent = 'Not quite — try again!';
    }
  });

  el.btnSkip.addEventListener('click', () => { streak = 0; el.streak.textContent = '0'; nextWord(); });
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  nextWord();
})();
