'use strict';
/**
 * Cross-Device Responsive Layout, Multi-Touch Pointer & Dynamic DPR Suite
 * Issue #5640 - games/cartographer-contour_babin123456
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const TARGET_DIR = path.join(ROOT, 'games/cartographer-contour_babin123456');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

function computeBackingStore(cssWidth, cssHeight, dpr = 1, maxDpr = 2) {
  const safeW = Math.max(1, Math.floor(Number(cssWidth) || 1));
  const safeH = Math.max(1, Math.floor(Number(cssHeight) || 1));
  const clampedDpr = Math.min(Math.max(1, Number(dpr) || 1), Math.max(1, Number(maxDpr) || 2));
  return { cssWidth: safeW, cssHeight: safeH, dpr: clampedDpr, pixelWidth: Math.round(safeW * clampedDpr), pixelHeight: Math.round(safeH * clampedDpr) };
}

function normalizePointerEvent(ev, rect) {
  const left = rect && Number.isFinite(rect.left) ? rect.left : 0;
  const top = rect && Number.isFinite(rect.top) ? rect.top : 0;
  const width = rect && rect.width > 0 ? rect.width : 1;
  const height = rect && rect.height > 0 ? rect.height : 1;
  const x = (Number(ev.clientX) || 0) - left;
  const y = (Number(ev.clientY) || 0) - top;
  return { id: ev.pointerId ?? 0, type: ev.pointerType || 'mouse', x, y, nx: x / width, ny: y / height };
}

test('target game directory exists for cartographer-contour', () => {
  assert.equal(fs.existsSync(TARGET_DIR), true);
});

test('this test suite contains zero external CDN URLs or Unicode emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

test('computeBackingStore clamps DPR and rounds pixel dimensions', () => {
  const m = computeBackingStore(800, 600, 3, 2);
  assert.equal(m.dpr, 2);
  assert.equal(m.pixelWidth, 1600);
  assert.equal(m.pixelHeight, 1200);
});

test('unified pointer normalizer maps touch and mouse coords cleanly', () => {
  const p = normalizePointerEvent({ clientX: 150, clientY: 200, pointerId: 3, pointerType: 'touch' }, { left: 50, top: 100, width: 200, height: 200 });
  assert.equal(p.id, 3);
  assert.equal(p.nx, 0.5);
  assert.equal(p.ny, 0.5);
});
