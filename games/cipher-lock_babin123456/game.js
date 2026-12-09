(() => {
  let secret = '';
  let tries = 0;
  let over = false;
  const el = {
    form: document.getElementById('guess-form'), input: document.getElementById('guess-input'),
    tries: document.getElementById('tries-val'), banner: document.getElementById('status-banner'),
    history: document.getElementById('history'), btnReset: document.getElementById('btn-reset'),
    btnHelp: document.getElementById('btn-help'), btnCloseHelp: document.getElementById('btn-close-help'),
    helpModal: document.getElementById('help-modal')
  };

  function newLock() {
    secret = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
    tries = 0; over = false; el.history.innerHTML = ''; el.input.value = '';
    el.tries.textContent = '0 / 8';
    el.banner.className = 'status-banner'; el.banner.textContent = 'Enter a 4-digit code (digits 0-9).';
  }

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (over) return;
    const g = el.input.value.trim();
    if (!/^\d{4}$/.test(g)) return;
    tries += 1;
    let exact = 0, near = 0;
    const sArr = secret.split(''), gArr = g.split('');
    for (let i = 0; i < 4; i++) {
      if (gArr[i] === sArr[i]) { exact += 1; sArr[i] = null; gArr[i] = null; }
    }
    for (let i = 0; i < 4; i++) {
      if (gArr[i] && sArr.includes(gArr[i])) { near += 1; sArr[sArr.indexOf(gArr[i])] = null; }
    }
    const li = document.createElement('li');
    li.innerHTML = `<span>${g}</span><span>Exact: ${exact} | Near: ${near}</span>`;
    el.history.prepend(li);
    el.tries.textContent = `${tries} / 8`;
    el.input.value = '';
    if (exact === 4) {
      over = true; el.banner.className = 'status-banner ok'; el.banner.textContent = `Unlocked in ${tries} attempts!`;
    } else if (tries >= 8) {
      over = true; el.banner.className = 'status-banner bad'; el.banner.textContent = `Locked out! Code was ${secret}.`;
    }
  });

  el.btnReset.addEventListener('click', newLock);
  el.btnHelp.addEventListener('click', () => el.helpModal.classList.remove('hidden'));
  el.btnCloseHelp.addEventListener('click', () => el.helpModal.classList.add('hidden'));
  newLock();
})();
