const test = require('node:test');
const assert = require('node:assert/strict');
const touch = require('../assets/js/a11y-touch-targets.js');

test('WCAG 2.5.8 touch targets validates 44x44px minimum and toggles root class', () => {
  assert.equal(touch.isCompliantTarget(44, 44), true);
  assert.equal(touch.isCompliantTarget(40, 44), false);
  const classes = new Set();
  const mockRoot = { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } };
  assert.equal(touch.toggleTouchTargets(mockRoot, true), true);
  assert.equal(classes.has('a11y-touch-targets'), true);
});
