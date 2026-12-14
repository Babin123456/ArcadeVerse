const test = require('node:test');
const assert = require('node:assert/strict');
const resizer = require('../assets/js/modal-freeform-resizer.js');

test('clampDimensions enforces minimum and viewport-bounded modal frame sizes', () => {
  assert.deepEqual(resizer.clampDimensions(100, 100, 1280, 800), { width: 320, height: 240 });
  assert.deepEqual(resizer.clampDimensions(2000, 2000, 1280, 800), { width: 1248, height: 736 });
  assert.deepEqual(resizer.clampDimensions(800, 500, 1280, 800), { width: 800, height: 500 });
});
