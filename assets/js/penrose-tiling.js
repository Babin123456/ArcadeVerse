(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.PenroseTiling = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PHI = (1 + Math.sqrt(5)) / 2;

  function createSunWheel() {
    const tris = [];
    for (let i = 0; i < 10; i++) {
      const a0 = ((2 * i - 1) * Math.PI) / 10;
      const a1 = ((2 * i + 1) * Math.PI) / 10;
      const b = [Math.cos(a0), Math.sin(a0)];
      const c = [Math.cos(a1), Math.sin(a1)];
      tris.push({ type: 0, a: [0, 0], b: i % 2 === 0 ? c : b, c: i % 2 === 0 ? b : c });
    }
    return tris;
  }

  function subdivide(tris) {
    const out = [];
    tris.forEach((t) => {
      if (t.type === 0) {
        const p = [t.a[0] + (t.b[0] - t.a[0]) / PHI, t.a[1] + (t.b[1] - t.a[1]) / PHI];
        out.push({ type: 0, a: t.c, b: p, c: t.b });
        out.push({ type: 1, a: p, b: t.c, c: t.a });
      } else {
        const q = [t.b[0] + (t.a[0] - t.b[0]) / PHI, t.b[1] + (t.a[1] - t.b[1]) / PHI];
        const r = [t.b[0] + (t.c[0] - t.b[0]) / PHI, t.b[1] + (t.c[1] - t.b[1]) / PHI];
        out.push({ type: 1, a: r, b: t.c, c: t.a });
        out.push({ type: 1, a: q, b: r, c: t.b });
        out.push({ type: 0, a: r, b: q, c: t.a });
      }
    });
    return out;
  }

  function generateTiling(depth) {
    let tris = createSunWheel();
    const steps = Math.max(0, Math.min(6, Math.floor(depth)));
    for (let i = 0; i < steps; i++) tris = subdivide(tris);
    return tris;
  }

  function mount(container) {
    if (!container || typeof document === 'undefined') return null;
    container.innerHTML = `
      <div class="av-penrose-lab">
        <div class="av-penrose-header">
          <h3>Penrose P2/P3 Aperiodic Subdivision Lab</h3>
          <div class="av-penrose-controls">
            <label>Depth <input id="penrose-depth" type="range" min="0" max="5" value="3"></label>
            <label><input id="penrose-ammann" type="checkbox" checked> Ammann Bars</label>
            <span id="penrose-count"></span>
          </div>
        </div>
        <canvas id="penrose-canvas" width="520" height="360"></canvas>
      </div>
    `;
    const canvas = container.querySelector('#penrose-canvas');
    const ctx = canvas.getContext('2d');
    const depthInput = container.querySelector('#penrose-depth');
    const ammannInput = container.querySelector('#penrose-ammann');
    const countEl = container.querySelector('#penrose-count');

    function render() {
      const tris = generateTiling(Number(depthInput.value));
      countEl.textContent = `${tris.length} Robinson triangles`;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const scale = 155;

      tris.forEach((t) => {
        ctx.beginPath();
        ctx.moveTo(cx + t.a[0] * scale, cy + t.a[1] * scale);
        ctx.lineTo(cx + t.b[0] * scale, cy + t.b[1] * scale);
        ctx.lineTo(cx + t.c[0] * scale, cy + t.c[1] * scale);
        ctx.closePath();
        ctx.fillStyle = t.type === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(245, 158, 11, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        if (ammannInput.checked) {
          const m1x = cx + ((t.a[0] + t.b[0]) * 0.5) * scale;
          const m1y = cy + ((t.a[1] + t.b[1]) * 0.5) * scale;
          const m2x = cx + ((t.b[0] + t.c[0]) * 0.5) * scale;
          const m2y = cy + ((t.b[1] + t.c[1]) * 0.5) * scale;
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
          ctx.beginPath();
          ctx.moveTo(m1x, m1y);
          ctx.lineTo(m2x, m2y);
          ctx.stroke();
        }
      });
    }

    depthInput.addEventListener('input', render);
    ammannInput.addEventListener('change', render);
    render();
    return { render };
  }

  return { PHI, createSunWheel, subdivide, generateTiling, mount };
}));
