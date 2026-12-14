const test = require('node:test');
const assert = require('node:assert/strict');
const ssss = require('../assets/js/ssss-diffusion.js');

test('SSSS separable kernel weights sum to 1.0 and 2-pass diffusion preserves alpha', () => {
  const k = ssss.buildSeparableKernel(4, 2.5);
  assert.equal(k.length, 9);
  const sum = k.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-9);
  assert.ok(Math.abs(k[0] - k[8]) < 1e-12);

  const img = new Uint8ClampedArray(4 * 4 * 4).fill(255);
  const out = ssss.applySeparablePass(img, 4, 4, k, true, [0.9, 0.4, 0.2]);
  assert.equal(out.length, img.length);
  assert.equal(out[3], 255);
});
