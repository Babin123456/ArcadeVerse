const test = require('node:test');
const assert = require('node:assert/strict');
const a11y = require('../assets/js/a11y-underline-links.js');

test('a11y underline links toggles class and persists boolean in storage', () => {
  const mem = new Map();
  const mockStorage = { getItem: (k) => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) };
  const classes = new Set();
  const mockRoot = { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } };

  assert.equal(a11y.setEnabled(true, mockRoot, mockStorage), true);
  assert.equal(classes.has('a11y-underline-links'), true);
  assert.equal(a11y.loadEnabled(mockStorage), true);

  assert.equal(a11y.setEnabled(false, mockRoot, mockStorage), false);
  assert.equal(classes.has('a11y-underline-links'), false);
});
