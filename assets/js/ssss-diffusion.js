(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SsssDiffusion = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function buildSeparableKernel(radius, variance) {
    const r = Math.max(1, Math.floor(radius));
    const v = Math.max(0.01, variance);
    const weights = [];
    let sum = 0;
    for (let i = -r; i <= r; i++) {
      const w = Math.exp(-(i * i) / (2 * v));
      weights.push(w);
      sum += w;
    }
    return weights.map((w) => w / sum);
  }

  function applySeparablePass(src, width, height, kernel, horizontal, channelWeights) {
    const out = new Uint8ClampedArray(src.length);
    const r = Math.floor(kernel.length / 2);
    const [wr, wg, wb] = channelWeights || [1, 0.45, 0.25];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let rr = 0, gg = 0, bb = 0;
        for (let k = -r; k <= r; k++) {
          const sx = horizontal ? Math.max(0, Math.min(width - 1, x + k)) : x;
          const sy = horizontal ? y : Math.max(0, Math.min(height - 1, y + k));
          const idx = (sy * width + sx) * 4;
          const w = kernel[k + r];
          rr += src[idx] * w;
          gg += src[idx + 1] * w;
          bb += src[idx + 2] * w;
        }
        const oIdx = (y * width + x) * 4;
        out[oIdx] = Math.round(src[oIdx] * (1 - wr) + rr * wr);
        out[oIdx + 1] = Math.round(src[oIdx + 1] * (1 - wg) + gg * wg);
        out[oIdx + 2] = Math.round(src[oIdx + 2] * (1 - wb) + bb * wb);
        out[oIdx + 3] = src[oIdx + 3];
      }
    }
    return out;
  }

  function mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = `
      <div class="av-ssss-studio">
        <div class="av-ssss-header">
          <h3>Separable Screen-Space Subsurface Scattering (SSSS)</h3>
        </div>
        <canvas id="ssss-canvas" width="480" height="240"></canvas>
        <div class="av-ssss-controls">
          <label>Scatter Radius <input id="ssss-radius" type="range" min="1" max="10" value="5"></label>
          <label>Red Bleed <input id="ssss-red" type="range" min="0" max="1" step="0.05" value="0.9"></label>
          <label>Variance <input id="ssss-var" type="range" min="0.5" max="8" step="0.5" value="3"></label>
        </div>
      </div>
    `;
    const canvas = container.querySelector('#ssss-canvas');
    const ctx = canvas.getContext('2d');
    const radiusEl = container.querySelector('#ssss-radius');
    const redEl = container.querySelector('#ssss-red');
    const varEl = container.querySelector('#ssss-var');

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.fillRect(w / 2 - 4, 20, 8, h - 40);

      const img = ctx.getImageData(0, 0, w, h);
      const kernel = buildSeparableKernel(Number(radiusEl.value), Number(varEl.value));
      const cw = [Number(redEl.value), 0.35, 0.15];
      const pass1 = applySeparablePass(img.data, w, h, kernel, true, cw);
      const pass2 = applySeparablePass(pass1, w, h, kernel, false, cw);
      img.data.set(pass2);
      ctx.putImageData(img, 0, 0);
    }

    [radiusEl, redEl, varEl].forEach((inp) => inp.addEventListener('input', render));
    render();
    return { render };
  }

  return { buildSeparableKernel, applySeparablePass, mount };
}));
