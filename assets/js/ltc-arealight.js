(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LtcArealight = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function integrateEdge(v1, v2) {
    const cosTheta = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
    const theta = Math.acos(cosTheta);
    const sinTheta = Math.sin(theta);
    const crossZ = v1[0] * v2[1] - v1[1] * v2[0];
    return sinTheta > 1e-6 ? (theta / sinTheta) * crossZ : crossZ;
  }

  function normalize3(v) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function evaluatePolygonIrradiance(vertices) {
    if (!Array.isArray(vertices) || vertices.length < 3) return 0;
    let sum = 0;
    for (let i = 0; i < vertices.length; i++) {
      const a = normalize3(vertices[i]);
      const b = normalize3(vertices[(i + 1) % vertices.length]);
      sum += integrateEdge(a, b);
    }
    return Math.max(0, sum / (2 * Math.PI));
  }

  function buildLightQuad(cx, cy, cz, halfW, halfH, tiltRad) {
    const c = Math.cos(tiltRad);
    const s = Math.sin(tiltRad);
    return [
      [cx - halfW, cy - halfH * c, cz - halfH * s],
      [cx + halfW, cy - halfH * c, cz - halfH * s],
      [cx + halfW, cy + halfH * c, cz + halfH * s],
      [cx - halfW, cy + halfH * c, cz + halfH * s]
    ];
  }

  function mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = `
      <div class="av-ltc-lab">
        <div class="av-ltc-header">
          <h3>LTC Analytic Polygonal Area-Light BRDF Lab</h3>
          <span id="ltc-readout"></span>
        </div>
        <canvas id="ltc-canvas" width="480" height="240"></canvas>
        <div class="av-ltc-controls">
          <label>Roughness <input id="ltc-rough" type="range" min="0.1" max="1.0" step="0.05" value="0.4"></label>
          <label>Light Tilt (deg) <input id="ltc-tilt" type="range" min="-60" max="60" step="5" value="15"></label>
          <label>Height <input id="ltc-height" type="range" min="0.5" max="3.0" step="0.1" value="1.2"></label>
        </div>
      </div>
    `;
    const canvas = container.querySelector('#ltc-canvas');
    const ctx = canvas.getContext('2d');
    const roughEl = container.querySelector('#ltc-rough');
    const tiltEl = container.querySelector('#ltc-tilt');
    const heightEl = container.querySelector('#ltc-height');
    const readout = container.querySelector('#ltc-readout');

    function render() {
      const rough = Number(roughEl.value);
      const tilt = (Number(tiltEl.value) * Math.PI) / 180;
      const h = Number(heightEl.value);
      const w = canvas.width;
      const ch = canvas.height;
      const img = ctx.createImageData(w, ch);
      let centerIrr = 0;

      for (let py = 0; py < ch; py++) {
        for (let px = 0; px < w; px++) {
          const sx = (px / w - 0.5) * 4.0;
          const sy = (py / ch - 0.5) * 2.0;
          const quad = buildLightQuad(-sx, -sy, h, 0.8 / rough, 0.45 / rough, tilt);
          const irr = Math.min(1, evaluatePolygonIrradiance(quad) * (1.2 - rough * 0.4));
          if (px === w >> 1 && py === ch >> 1) centerIrr = irr;
          const idx = (py * w + px) * 4;
          const lum = Math.round(irr * 255);
          img.data[idx] = lum;
          img.data[idx + 1] = Math.round(lum * 0.92);
          img.data[idx + 2] = Math.round(lum * 0.78);
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      readout.textContent = `Center Irradiance: ${centerIrr.toFixed(3)}`;
    }

    [roughEl, tiltEl, heightEl].forEach((inp) => inp.addEventListener('input', render));
    render();
    return { render };
  }

  return { integrateEdge, evaluatePolygonIrradiance, buildLightQuad, mount };
}));
