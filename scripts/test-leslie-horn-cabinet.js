const test = require('node:test');
const assert = require('node:assert/strict');
const leslie = require('../assets/js/leslie-horn-cabinet.js');

test('Leslie horn Doppler shift, AM modulation, and rotor inertia step cleanly', () => {
  const fUp = leslie.computeDopplerShift(440, 400, 0.2, Math.PI / 2);
  const fDown = leslie.computeDopplerShift(440, 400, 0.2, -Math.PI / 2);
  assert.ok(fUp > 440);
  assert.ok(fDown < 440);

  const am = leslie.computeAmplitudeMod(Math.PI, 0.8);
  assert.ok(am >= 0 && am <= 1);

  const nextRpm = leslie.stepRotor(48, 400, 1.0, 0.5);
  assert.ok(nextRpm > 48 && nextRpm < 400);
});
