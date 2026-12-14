const test = require('node:test');
const assert = require('node:assert/strict');
const spacing = require('../assets/js/a11y-text-spacing.js');

test('WCAG 1.4.12 text spacing clamps bounds and sets CSS custom properties', () => {
  const props = new Map();
  const mockRoot = { style: { setProperty: (k, v) => props.set(k, v) } };
  const res = spacing.applySpacing(mockRoot, { lineHeight: 3.0, letterSpacing: 0.15, wordSpacing: -1 });
  assert.equal(res.lineHeight, 2.2);
  assert.equal(res.letterSpacing, 0.15);
  assert.equal(res.wordSpacing, 0);
  assert.equal(props.get('--av-line-height'), '2.2');
});
