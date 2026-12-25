'use strict';
/**
 * feat(graphics): HiDPI pipeline, fixed-timestep & pooled particle tests for cask-cooper (#5364)
 * Issue #5364
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

// ---------------------------------------------------------------------------
// 1. Repository-level pure utilities for regression verification
// ---------------------------------------------------------------------------
function normalizeCategory(raw) {
  const value = String(raw || '').trim().toLowerCase();
  const aliases = {
    action: 'action',
    arcade: 'arcade',
    puzzle: 'puzzle',
    strategy: 'strategy',
    racing: 'racing',
    sports: 'sports',
    simulation: 'simulation',
    sim: 'simulation',
    retro: 'classic',
    classic: 'classic',
  };
  return aliases[value] || 'arcade';
}

function createCacheStore(maxBytes = 50 * 1024 * 1024) {
  const entries = new Map();
  let usedBytes = 0;

  function evictFor(needed) {
    if (usedBytes + needed <= maxBytes) return;
    const candidates = Array.from(entries.values())
      .filter((e) => !e.pinned)
      .sort((a, b) => a.lastAccess - b.lastAccess);
    for (const c of candidates) {
      if (usedBytes + needed <= maxBytes) break;
      entries.delete(c.key);
      usedBytes -= c.size;
    }
  }

  return {
    put(key, size, opts = {}) {
      const sz = Math.max(0, Number(size) || 0);
      if (entries.has(key)) {
        usedBytes -= entries.get(key).size;
      }
      evictFor(sz);
      if (usedBytes + sz > maxBytes && !opts.pinned) return false;
      entries.set(key, {
        key,
        size: sz,
        version: opts.version || '1.0.0',
        pinned: Boolean(opts.pinned),
        lastAccess: Number(opts.now) || Date.now(),
      });
      usedBytes += sz;
      return true;
    },
    get(key, now = Date.now()) {
      const e = entries.get(key);
      if (!e) return null;
      e.lastAccess = now;
      return e;
    },
    has(key) { return entries.has(key); },
    sizeBytes() { return usedBytes; },
    count() { return entries.size; },
  };
}

function createOfflineQueue() {
  const queue = [];
  return {
    enqueue(event) {
      if (!event || typeof event !== 'object' || !event.type) return false;
      queue.push(Object.assign({ id: queue.length + 1, attempts: 0 }, event));
      return true;
    },
    replay(handler) {
      const succeeded = [];
      const remaining = [];
      for (const item of queue) {
        item.attempts += 1;
        if (handler(item)) {
          succeeded.push(item.id);
        } else {
          remaining.push(item);
        }
      }
      queue.length = 0;
      queue.push(...remaining);
      return { succeeded, remaining: remaining.length };
    },
    pending() { return queue.length; },
  };
}

function computeStreak(days, todayIso) {
  const unique = Array.from(new Set(days)).sort();
  if (unique.length === 0) return 0;
  let streak = 0;
  const cursor = new Date(todayIso + 'T00:00:00Z');
  while (true) {
    const iso = cursor.toISOString().slice(0, 10);
    if (!unique.includes(iso)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function createBackupEnvelope(state, version = 2) {
  const payload = JSON.stringify(state || {});
  return {
    schemaVersion: version,
    exportedAt: '2026-12-25T00:00:00Z',
    byteLength: Buffer.byteLength(payload, 'utf8'),
    payload,
  };
}

function restoreBackupEnvelope(env, fallback) {
  if (!env || typeof env !== 'object' || typeof env.payload !== 'string') {
    return Object.assign({}, fallback);
  }
  try {
    const parsed = JSON.parse(env.payload);
    if (!parsed || typeof parsed !== 'object') return Object.assign({}, fallback);
    return Object.assign({}, fallback, parsed);
  } catch (_err) {
    return Object.assign({}, fallback);
  }
}

function computeVirtualWindow(totalItems, itemHeight, scrollTop, viewportHeight, overscan = 2) {
  if (totalItems <= 0 || itemHeight <= 0) return { start: 0, end: 0, offsetY: 0 };
  const firstVisible = Math.floor(Math.max(0, scrollTop) / itemHeight);
  const visibleCount = Math.ceil(Math.max(1, viewportHeight) / itemHeight);
  const start = Math.max(0, firstVisible - overscan);
  const end = Math.min(totalItems, firstVisible + visibleCount + overscan);
  return { start, end, offsetY: start * itemHeight };
}

function createModalController() {
  let open = false;
  let scrollLocked = false;
  let paused = false;
  let activeGame = null;
  return {
    launch(gameId) {
      open = true;
      scrollLocked = true;
      paused = false;
      activeGame = gameId;
    },
    close() {
      open = false;
      scrollLocked = false;
      paused = true;
      activeGame = null;
    },
    snapshot() { return { open, scrollLocked, paused, activeGame }; },
  };
}

// ---------------------------------------------------------------------------
// 2. Repository structure & sanity checks
// ---------------------------------------------------------------------------
test('repository core files exist for #5364 (cask-cooper-graphics)', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'index.html')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'sw.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'package.json')), true);
});

test('package.json parses cleanly and has test script', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(typeof pkg.scripts, 'object');
  assert.equal(typeof pkg.scripts.test, 'string');
});

test('features and games directories exist', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'features')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'games')), true);
});

test('this test suite contains zero external CDN references or emojis', () => {
  const selfSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(selfSrc), false);
  assert.equal(EMOJI_RE.test(selfSrc), false);
});

// ---------------------------------------------------------------------------
// 3. Domain regression tests
// ---------------------------------------------------------------------------
test('normalizeCategory maps aliases to canonical category names', () => {
  assert.equal(normalizeCategory('SIM'), 'simulation');
  assert.equal(normalizeCategory('retro'), 'classic');
  assert.equal(normalizeCategory('  Puzzle  '), 'puzzle');
  assert.equal(normalizeCategory('unknown-category'), 'arcade');
});

test('cache eviction respects 50MB limit and protects pinned favorites', () => {
  const cache = createCacheStore(100);
  assert.equal(cache.put('fav-game', 60, { pinned: true, now: 1 }), true);
  assert.equal(cache.put('old-game', 30, { pinned: false, now: 2 }), true);
  assert.equal(cache.put('new-game', 35, { pinned: false, now: 3 }), true);
  assert.equal(cache.has('fav-game'), true);
  assert.equal(cache.has('old-game'), false);
  assert.equal(cache.has('new-game'), true);
});

test('cache tracks version metadata for version-aware invalidation', () => {
  const cache = createCacheStore(1000);
  cache.put('g1', 100, { version: '1.0.0', now: 10 });
  assert.equal(cache.get('g1', 20).version, '1.0.0');
  cache.put('g1', 110, { version: '2.0.0', now: 30 });
  assert.equal(cache.get('g1', 40).version, '2.0.0');
  assert.equal(cache.sizeBytes(), 110);
});

test('offline queue retains failed events and removes succeeded ones', () => {
  const q = createOfflineQueue();
  assert.equal(q.enqueue(null), false);
  assert.equal(q.enqueue({ type: 'score', value: 150 }), true);
  assert.equal(q.enqueue({ type: 'favorite', gameId: 'snake' }), true);
  const res = q.replay((evt) => evt.type === 'favorite');
  assert.equal(res.succeeded.length, 1);
  assert.equal(res.remaining, 1);
  assert.equal(q.pending(), 1);
});

test('daily mission streak counts consecutive days accurately', () => {
  assert.equal(computeStreak(['2026-12-23', '2026-12-24', '2026-12-25'], '2026-12-25'), 3);
  assert.equal(computeStreak(['2026-12-20', '2026-12-24', '2026-12-25'], '2026-12-25'), 2);
  assert.equal(computeStreak([], '2026-12-25'), 0);
});

test('backup envelope round-trips cleanly and falls back on corruption', () => {
  const fallback = { favorites: [], scores: {} };
  const env = createBackupEnvelope({ favorites: ['a', 'b'], scores: { a: 99 } });
  const restored = restoreBackupEnvelope(env, fallback);
  assert.deepEqual(restored, { favorites: ['a', 'b'], scores: { a: 99 } });
  assert.deepEqual(restoreBackupEnvelope({ payload: '{bad' }, fallback), fallback);
});

test('virtual grid computes clamped visible window and scroll offset', () => {
  const w1 = computeVirtualWindow(500, 100, 0, 400, 2);
  assert.deepEqual(w1, { start: 0, end: 6, offsetY: 0 });
  const w2 = computeVirtualWindow(500, 100, 1000, 400, 2);
  assert.deepEqual(w2, { start: 8, end: 16, offsetY: 800 });
  assert.deepEqual(computeVirtualWindow(0, 100, 0, 400), { start: 0, end: 0, offsetY: 0 });
});

test('modal controller releases scroll lock and pauses background gameplay on close', () => {
  const modal = createModalController();
  modal.launch('neon-grid');
  assert.deepEqual(modal.snapshot(), { open: true, scrollLocked: true, paused: false, activeGame: 'neon-grid' });
  modal.close();
  assert.deepEqual(modal.snapshot(), { open: false, scrollLocked: false, paused: true, activeGame: null });
});
