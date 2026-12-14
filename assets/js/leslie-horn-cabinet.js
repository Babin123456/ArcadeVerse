(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LeslieHornCabinet = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MODES = {
    stop: { hornRpm: 0, drumRpm: 0, label: 'Brake / Stop' },
    chorale: { hornRpm: 48, drumRpm: 40, label: 'Chorale (Slow)' },
    tremolo: { hornRpm: 400, drumRpm: 340, label: 'Tremolo (Fast)' }
  };

  function computeDopplerShift(baseFreq, rotorRpm, radiusM, angleRad) {
    const omega = (rotorRpm * 2 * Math.PI) / 60;
    const vTangential = omega * radiusM * Math.sin(angleRad);
    const cSound = 343.0;
    return baseFreq * (cSound / (cSound - vTangential));
  }

  function computeAmplitudeMod(angleRad, depth) {
    const d = Math.max(0, Math.min(1, depth));
    return 1 - d * 0.5 * (1 - Math.cos(angleRad));
  }

  function stepRotor(currentRpm, targetRpm, inertiaSec, dt) {
    const alpha = Math.min(1, dt / Math.max(0.05, inertiaSec));
    return currentRpm + (targetRpm - currentRpm) * alpha;
  }

  function mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = `
      <div class="av-leslie-cabinet">
        <div class="av-leslie-header">
          <h3>Dual-Rotor Leslie Horn &amp; Drum Modulator</h3>
          <div class="av-leslie-modes">
            <button type="button" data-mode="stop">Stop</button>
            <button type="button" data-mode="chorale" class="active">Chorale</button>
            <button type="button" data-mode="tremolo">Tremolo</button>
            <button type="button" id="leslie-audio-btn">Audio: Off</button>
          </div>
        </div>
        <canvas id="leslie-canvas" width="560" height="240"></canvas>
        <div class="av-leslie-controls">
          <label>AM Depth <input id="leslie-depth" type="range" min="0" max="1" step="0.05" value="0.7"></label>
          <label>Horn Inertia (s) <input id="leslie-inertia" type="range" min="0.2" max="3.0" step="0.1" value="1.2"></label>
          <span id="leslie-readout">Horn: 48 RPM | Drum: 40 RPM</span>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#leslie-canvas');
    const ctx = canvas.getContext('2d');
    const readout = container.querySelector('#leslie-readout');
    const depthInput = container.querySelector('#leslie-depth');
    const inertiaInput = container.querySelector('#leslie-inertia');
    const audioBtn = container.querySelector('#leslie-audio-btn');

    let targetMode = 'chorale';
    let hornRpm = 48;
    let drumRpm = 40;
    let hornAngle = 0;
    let drumAngle = 0;
    let last = performance.now();
    let audioCtx = null;
    let osc = null;
    let gainNode = null;

    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        targetMode = btn.dataset.mode;
        container.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    audioBtn.addEventListener('click', () => {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gainNode = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 220;
        gainNode.gain.value = 0.05;
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.start();
        audioBtn.textContent = 'Audio: On';
      } else {
        audioCtx.close();
        audioCtx = null;
        osc = null;
        gainNode = null;
        audioBtn.textContent = 'Audio: Off';
      }
    });

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const inertia = Number(inertiaInput.value);
      const depth = Number(depthInput.value);
      const tgt = MODES[targetMode];
      hornRpm = stepRotor(hornRpm, tgt.hornRpm, inertia, dt);
      drumRpm = stepRotor(drumRpm, tgt.drumRpm, inertia * 1.4, dt);
      hornAngle = (hornAngle + ((hornRpm * 2 * Math.PI) / 60) * dt) % (Math.PI * 2);
      drumAngle = (drumAngle - ((drumRpm * 2 * Math.PI) / 60) * dt) % (Math.PI * 2);

      if (osc && gainNode && audioCtx) {
        osc.frequency.setValueAtTime(computeDopplerShift(220, hornRpm, 0.18, hornAngle), audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.06 * computeAmplitudeMod(hornAngle, depth), audioCtx.currentTime);
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const drawRotor = (cx, cy, r, ang, color, label) => {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(label, cx, cy + r + 18);
      };
      drawRotor(170, 110, 68, hornAngle, '#38bdf8', 'Treble Horn');
      drawRotor(390, 110, 68, drumAngle, '#f59e0b', 'Bass Drum');
      readout.textContent = `Horn: ${Math.round(hornRpm)} RPM | Drum: ${Math.round(drumRpm)} RPM`;
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
    return { destroy: () => { if (audioCtx) audioCtx.close(); } };
  }

  return { MODES, computeDopplerShift, computeAmplitudeMod, stepRotor, mount };
}));
