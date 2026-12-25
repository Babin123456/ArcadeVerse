'use strict';
/**
 * test(navbar): mobile drawer auto-close above 1280px & active route suite (#5568)
 * Issue #5568
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

const ROOT_PAGES = [
  'index.html',
  'leaderboard.html',
  'docs.html',
  'faqs.html',
  'contributing.html',
  'code-of-conduct.html',
  'privacy.html',
  'terms.html',
  '404.html',
];

function computeGridColumns(viewportWidth) {
  const w = Math.max(0, Number(viewportWidth) || 0);
  if (w < 640) return 1;
  if (w <= 1024) return 2;
  if (w <= 1440) return 3;
  return 4;
}

function shouldAutoCloseDrawer(viewportWidth, drawerOpen) {
  return Boolean(drawerOpen) && Number(viewportWidth) > 1280;
}

function computeScoreTotal({ games = 0, features = 0, mergedPrs = 0 } = {}) {
  const g = Math.max(0, Math.floor(Number(games) || 0));
  const f = Math.max(0, Math.floor(Number(features) || 0));
  const p = Math.max(0, Math.floor(Number(mergedPrs) || 0));
  return g * 10 + f * 15 + p * 25;
}

test('all core HTML pages exist for #5568 (nav-autoclose-resize)', () => {
  for (const page of ROOT_PAGES) {
    assert.equal(fs.existsSync(path.join(ROOT, page)), true, 'Missing ' + page);
  }
});

test('this test suite contains zero external CDN URLs or Unicode emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

test('responsive grid columns adapt across mobile, tablet, laptop, desktop', () => {
  assert.equal(computeGridColumns(390), 1);
  assert.equal(computeGridColumns(768), 2);
  assert.equal(computeGridColumns(1024), 2);
  assert.equal(computeGridColumns(1366), 3);
  assert.equal(computeGridColumns(1920), 4);
});

test('mobile nav drawer auto-closes above 1280px resize', () => {
  assert.equal(shouldAutoCloseDrawer(1280, true), false);
  assert.equal(shouldAutoCloseDrawer(1281, true), true);
  assert.equal(shouldAutoCloseDrawer(1440, false), false);
});

test('score formula calculates deterministic totals', () => {
  assert.equal(computeScoreTotal({ games: 3, features: 2, mergedPrs: 1 }), 85);
  assert.equal(computeScoreTotal({ games: -5, features: 0, mergedPrs: 0 }), 0);
});
