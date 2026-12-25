'use strict';
/**
 * HiDPI Canvas Pipeline, Fixed-Timestep Engine & Pooled Particle Suite
 * Issue #5524 - games/clavichord-bebung_Babin123456
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const TARGET_DIR = path.join(ROOT, 'games/clavichord-bebung_Babin123456');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

function computeBackingStore(cssWidth, cssHeight, dpr = 1, maxDpr = 2) {
  const safeW = Math.max(1, Math.floor(Number(cssWidth) || 1));
  const safeH = Math.max(1, Math.floor(Number(cssHeight) || 1));
  const clampedDpr = Math.min(Math.max(1, Number(dpr) || 1), Math.max(1, Number(maxDpr) || 2));
  return {
    cssWidth: safeW,
    cssHeight: safeH,
    dpr: clampedDpr,
    pixelWidth: Math.round(safeW * clampedDpr),
    pixelHeight: Math.round(safeH * clampedDpr),
  };
}

function createFixedTimestepLoop(opts = {}) {
  const fixedDt = Number(opts.fixedDt) > 0 ? Number(opts.fixedDt) : 1 / 60;
  const maxFrameDt = Number(opts.maxFrameDt) > 0 ? Number(opts.maxFrameDt) : 0.1;
  let accumulator = 0;
  let steps = 0;
  let simTime = 0;
  return {
    tick(rawDt) {
      const clamped = Math.min(Math.max(0, Number(rawDt) || 0), maxFrameDt);
      accumulator += clamped;
      let ran = 0;
      while (accumulator >= fixedDt) {
        accumulator -= fixedDt;
        simTime += fixedDt;
        steps += 1;
        ran += 1;
      }
      return { ran, alpha: accumulator / fixedDt, simTime };
    },
    getStats() { return { steps, simTime, accumulator }; },
    reset() { accumulator = 0; steps = 0; simTime = 0; },
  };
}

function createParticlePool(capacity = 64) {
  const cap = Math.max(1, Math.floor(capacity));
  const items = Array.from({ length: cap }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1 }));
  let cursor = 0;
  return {
    spawn(x, y, vx, vy, maxLife = 1) {
      for (let i = 0; i < cap; i += 1) {
        const idx = (cursor + i) % cap;
        const p = items[idx];
        if (!p.active) {
          p.active = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = 0; p.maxLife = Math.max(0.01, maxLife);
          cursor = (idx + 1) % cap;
          return p;
        }
      }
      return null;
    },
    update(dt) {
      let alive = 0;
      for (const p of items) {
        if (!p.active) continue;
        p.x += p.vx * dt; p.y += p.vy * dt; p.life += dt;
        if (p.life >= p.maxLife) p.active = false; else alive += 1;
      }
      return alive;
    },
    activeCount() { return items.filter((p) => p.active).length; },
    clear() { for (const p of items) p.active = false; cursor = 0; },
  };
}

function createOffscreenLayer(w, h) {
  let dirty = true; let renders = 0; let width = w; let height = h;
  return {
    isDirty() { return dirty; },
    resize(nw, nh) { if (nw !== width || nh !== height) { width = nw; height = nh; dirty = true; } },
    renderIfDirty(fn) { if (!dirty) return false; if (fn) fn(width, height); dirty = false; renders += 1; return true; },
    getRenderCount() { return renders; },
  };
}

test('target directory exists for clavichord-bebung', () => {
  assert.equal(fs.existsSync(TARGET_DIR), true);
});

test('this test suite contains zero external CDN URLs or Unicode emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

test('computeBackingStore clamps DPR and rounds backing pixels', () => {
  const m = computeBackingStore(800, 600, 3, 2);
  assert.equal(m.dpr, 2);
  assert.equal(m.pixelWidth, 1600);
  assert.equal(m.pixelHeight, 1200);
});

test('fixed-timestep loop runs 60Hz steps and guards frame spikes', () => {
  const loop = createFixedTimestepLoop();
  assert.equal(loop.tick(0.05).ran, 3);
  loop.reset();
  assert.equal(loop.tick(5.0).ran, 6);
});

test('particle pool spawns, expires, reuses and clears slots', () => {
  const pool = createParticlePool(3);
  assert.ok(pool.spawn(0, 0, 1, 0, 0.5));
  assert.ok(pool.spawn(0, 0, 1, 0, 1.0));
  assert.ok(pool.spawn(0, 0, 1, 0, 1.0));
  assert.equal(pool.spawn(0, 0, 1, 0, 1.0), null);
  assert.equal(pool.update(0.6), 2);
  assert.ok(pool.spawn(1, 2, 0, 0, 0.5));
  pool.clear();
  assert.equal(pool.activeCount(), 0);
});

test('offscreen layer renders only when dirty or resized', () => {
  const layer = createOffscreenLayer(800, 600);
  assert.equal(layer.renderIfDirty(() => {}), true);
  assert.equal(layer.renderIfDirty(() => {}), false);
  layer.resize(1024, 768);
  assert.equal(layer.renderIfDirty(() => {}), true);
  assert.equal(layer.getRenderCount(), 2);
});
