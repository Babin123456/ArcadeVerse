const test = require('node:test');
const assert = require('node:assert/strict');
const ltc = require('../assets/js/ltc-arealight.js');

test('LTC polygon irradiance and tilted light quad remain non-negative and bounded', () => {
  const quad = ltc.buildLightQuad(0, 0, 1.0, 0.5, 0.5, 0.2);
  const irr = ltc.evaluatePolygonIrradiance(quad);
  assert.ok(irr > 0 && irr <= 1.0);
  assert.equal(ltc.evaluatePolygonIrradiance([]), 0);
});
