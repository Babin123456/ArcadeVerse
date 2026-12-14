(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.KapitzaPendulum = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function isInvertedStable(amp, freq, length, g = 9.81) {
    const lhs = Math.pow(amp * freq, 2);
    const rhs = 2 * g * length;
    return lhs > rhs;
  }

  function stepRk4(state, dt, params) {
    const { theta, omega, t } = state;
    const { amp, freq, length, damping = 0.08, g = 9.81 } = params;
    const accel = (th, om, time) => {
      const pivotAcc = -amp * freq * freq * Math.cos(freq * time);
      return -((g + pivotAcc) / length) * Math.sin(th) - damping * om;
    };
    const k1t = omega;
    const k1o = accel(theta, omega, t);
    const k2t = omega + 0.5 * dt * k1o;
    const k2o = accel(theta + 0.5 * dt * k1t, k2t, t + 0.5 * dt);
    const k3t = omega + 0.5 * dt * k2o;
    const k3o = accel(theta + 0.5 * dt * k2t, k3t, t + 0.5 * dt);
    const k4t = omega + dt * k3o;
    const k4o = accel(theta + dt * k3t, k4t, t + dt);
    return {
      theta: theta + (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t),
      omega: omega + (dt / 6) * (k1o + 2 * k2o + 2 * k3o + k4o),
      t: t + dt
    };
  }

  function mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = `
      <div class="av-kapitza-lab">
        <div class="av-kapitza-header">
          <h3>Kapitza Inverted Pendulum Stabilization Lab</h3>
          <span id="kapitza-status"></span>
        </div>
        <canvas id="kapitza-canvas" width="520" height="300"></canvas>
        <div class="av-kapitza-controls">
          <label>Drive Amp (m) <input id="kap-amp" type="range" min="0.01" max="0.08" step="0.005" value="0.05"></label>
          <label>Drive Freq (rad/s) <input id="kap-freq" type="range" min="10" max="140" step="5" value="100"></label>
          <button type="button" id="kap-nudge">Nudge Pendulum</button>
          <button type="button" id="kap-reset">Reset Inverted</button>
        </div>
      </div>
    `;
    const canvas = container.querySelector('#kapitza-canvas');
    const ctx = canvas.getContext('2d');
    const ampEl = container.querySelector('#kap-amp');
    const freqEl = container.querySelector('#kap-freq');
    const statusEl = container.querySelector('#kapitza-status');
    const nudgeBtn = container.querySelector('#kap-nudge');
    const resetBtn = container.querySelector('#kap-reset');

    let sim = { theta: Math.PI - 0.12, omega: 0, t: 0 };
    const length = 0.5;
    let last = performance.now();

    nudgeBtn.addEventListener('click', () => { sim.omega += 1.5; });
    resetBtn.addEventListener('click', () => { sim = { theta: Math.PI - 0.12, omega: 0, t: 0 }; });

    function frame(now) {
      const dt = Math.min(0.02, (now - last) / 1000);
      last = now;
      const amp = Number(ampEl.value);
      const freq = Number(freqEl.value);
      const subSteps = 10;
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        sim = stepRk4(sim, subDt, { amp, freq, length });
      }

      const stable = isInvertedStable(amp, freq, length);
      statusEl.textContent = stable ? 'STABLE INVERTED' : 'UNSTABLE';
      statusEl.className = stable ? 'ok' : 'bad';

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const pivotY = canvas.height / 2 + amp * Math.cos(freq * sim.t) * 280;
      const rodLen = 105;
      const bobX = cx + Math.sin(sim.theta) * rodLen;
      const bobY = pivotY + Math.cos(sim.theta) * rodLen;

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, pivotY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = stable ? '#22c55e' : '#ef4444';
      ctx.beginPath();
      ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
      ctx.fill();

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
    return { getState: () => sim };
  }

  return { isInvertedStable, stepRk4, mount };
}));
