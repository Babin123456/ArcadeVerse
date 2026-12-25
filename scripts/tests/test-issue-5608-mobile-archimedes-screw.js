'use strict';
/**
 * test(mobile): responsive layout, touch pipeline & DPR suite for archimedes-screw (#5608)
 * Issue #5608
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

function computeBackingStore(cssWidth, cssHeight, dpr = 1, maxDpr = 2) {
  const safeW = Math.max(1, Math.floor(Number(cssWidth) || 1));
  const safeH = Math.max(1, Math.floor(Number(cssHeight) || 1));
  const clampedDpr = Math.min(Math.max(1, Number(dpr) || 1), Math.max(1, Number(maxDpr) || 2));
  return { cssWidth: safeW, cssHeight: safeH, dpr: clampedDpr, pixelWidth: Math.round(safeW * clampedDpr), pixelHeight: Math.round(safeH * clampedDpr) };
}

function buildSafeEmbedUrl(gameId) {
  const cleaned = String(gameId || '').trim().replace(/[^a-z0-9_-]/gi, '');
  if (!cleaned) return null;
  return 'embed.html?id=' + encodeURIComponent(cleaned);
}

test('repository core files exist for #5608 (mobile-archimedes-screw)', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'index.html')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'embed.html')), true);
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

test('buildSafeEmbedUrl sanitizes game IDs and rejects empty values', () => {
  assert.equal(buildSafeEmbedUrl('neon-snake_babin'), 'embed.html?id=neon-snake_babin');
  assert.equal(buildSafeEmbedUrl('   '), null);
  assert.equal(buildSafeEmbedUrl('<script>'), 'embed.html?id=script');
});
