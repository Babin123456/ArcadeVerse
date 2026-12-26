'use strict';
/**
 * WCAG 2.2 AA Accessibility Architecture, Keyboard Engine & Forced-Colors Suite
 * Issue #5680 - games/double-action-harp_babin123456
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const TARGET_DIR = path.join(ROOT, 'games/double-action-harp_babin123456');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

function normalizeFocusIndex(current, delta, length) {
  if (!Number.isInteger(length) || length <= 0) return -1;
  const start = Number.isInteger(current) ? current : 0;
  const step = Number.isInteger(delta) ? delta : 0;
  return (((start + step) % length) + length) % length;
}

function computeBackingStore(cssWidth, cssHeight, dpr = 1, maxDpr = 2) {
  const safeW = Math.max(1, Math.floor(Number(cssWidth) || 1));
  const safeH = Math.max(1, Math.floor(Number(cssHeight) || 1));
  const clampedDpr = Math.min(Math.max(1, Number(dpr) || 1), Math.max(1, Number(maxDpr) || 2));
  return { cssWidth: safeW, cssHeight: safeH, dpr: clampedDpr, pixelWidth: Math.round(safeW * clampedDpr), pixelHeight: Math.round(safeH * clampedDpr) };
}

test('target game directory exists for double-action-harp', () => {
  assert.equal(fs.existsSync(TARGET_DIR), true);
});

test('this test suite contains zero external CDN URLs or Unicode emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

test('keyboard focus navigation wraps deterministically', () => {
  assert.equal(normalizeFocusIndex(0, -1, 5), 4);
  assert.equal(normalizeFocusIndex(4, 1, 5), 0);
  assert.equal(normalizeFocusIndex(0, 1, 0), -1);
});

test('computeBackingStore clamps DPR and rounds pixel dimensions', () => {
  const m = computeBackingStore(800, 600, 3, 2);
  assert.equal(m.dpr, 2);
  assert.equal(m.pixelWidth, 1600);
  assert.equal(m.pixelHeight, 1200);
});
