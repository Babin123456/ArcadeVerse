const test = require('node:test');
const assert = require('node:assert/strict');
const hint = require('../assets/js/mobile-aspect-hint.js');

test('mobile aspect hint detects orientation mismatch and respects dismissal', () => {
  assert.equal(hint.detectOrientation(390, 844), 'portrait');
  assert.equal(hint.detectOrientation(844, 390), 'landscape');
  assert.equal(hint.shouldShowAspectHint('landscape', 390, 844, false), true);
  assert.equal(hint.shouldShowAspectHint('landscape', 844, 390, false), false);
  assert.equal(hint.shouldShowAspectHint('landscape', 390, 844, true), false);
});
