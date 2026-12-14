const test = require('node:test');
const assert = require('node:assert/strict');
const pill = require('../assets/js/resume-scroll-pill.js');

test('resume scroll pill persists scrollY and determines visibility threshold cleanly', () => {
  const mem = new Map();
  const mockStorage = { getItem: (k) => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) };
  assert.equal(pill.saveScrollPosition(mockStorage, 640), 640);
  assert.equal(pill.loadScrollPosition(mockStorage), 640);
  assert.equal(pill.shouldShowPill(640, 0), true);
  assert.equal(pill.shouldShowPill(640, 600), false);
  assert.equal(pill.shouldShowPill(100, 0), false);
});
