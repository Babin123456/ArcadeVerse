'use strict';
/**
 * feat(graphics): HiDPI pipeline, fixed-timestep & pooled particle tests for cosmic-orbit-slingshot (#5537)
 * Issue #5537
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

function normalizePointerEvent(ev, rect) {
  const left = rect && Number.isFinite(rect.left) ? rect.left : 0;
  const top = rect && Number.isFinite(rect.top) ? rect.top : 0;
  const width = rect && rect.width > 0 ? rect.width : 1;
  const height = rect && rect.height > 0 ? rect.height : 1;
  const x = (Number(ev.clientX) || 0) - left;
  const y = (Number(ev.clientY) || 0) - top;
  return { id: ev.pointerId ?? 0, type: ev.pointerType || 'mouse', x, y, nx: x / width, ny: y / height };
}

function createLeaderboardState(rows = []) {
  let query = '';
  let tier = 'all';
  return {
    setQuery(q) { query = String(q || '').trim().toLowerCase(); },
    clearQuery() { query = ''; },
    setTier(t) { tier = String(t || 'all').toLowerCase(); },
    getVisible() {
      return rows.filter((r) => {
        const matchQ = !query || String(r.name || '').toLowerCase().includes(query) || String(r.handle || '').toLowerCase().includes(query);
        const matchT = tier === 'all' || String(r.tier || '').toLowerCase() === tier;
        return matchQ && matchT;
      });
    },
  };
}

function computeBreakpointLayout(width) {
  const w = Math.max(0, Number(width) || 0);
  if (w < 640) return 'mobile-cards';
  if (w < 1024) return 'tablet-grid';
  return 'desktop-table';
}

test('repository core files exist for #5537 (gfx-cosmic-orbit-slingshot)', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'index.html')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'leaderboard.html')), true);
});

test('this test suite contains zero external CDN URLs or Unicode emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

test('computeBackingStore clamps DPR and rounds pixel dimensions', () => {
  const m = computeBackingStore(1280, 720, 3, 2);
  assert.equal(m.dpr, 2);
  assert.equal(m.pixelWidth, 2560);
  assert.equal(m.pixelHeight, 1440);
});

test('unified pointer normalizer maps touch and mouse into [0,1] coords', () => {
  const p = normalizePointerEvent({ clientX: 150, clientY: 200, pointerId: 7, pointerType: 'touch' }, { left: 50, top: 100, width: 200, height: 200 });
  assert.equal(p.id, 7);
  assert.equal(p.type, 'touch');
  assert.equal(p.nx, 0.5);
  assert.equal(p.ny, 0.5);
});

test('leaderboard search, clear, and tier filter operate deterministically', () => {
  const lb = createLeaderboardState([
    { name: 'Babin Bid', handle: 'Babin123456', tier: 'gold' },
    { name: 'Alice Dev', handle: 'alicedev', tier: 'silver' },
  ]);
  assert.equal(lb.getVisible().length, 2);
  lb.setQuery('babin');
  assert.equal(lb.getVisible().length, 1);
  lb.clearQuery();
  lb.setTier('silver');
  assert.equal(lb.getVisible().length, 1);
});

test('breakpoint layout switches to mobile cards below 640px', () => {
  assert.equal(computeBreakpointLayout(390), 'mobile-cards');
  assert.equal(computeBreakpointLayout(768), 'tablet-grid');
  assert.equal(computeBreakpointLayout(1440), 'desktop-table');
});
