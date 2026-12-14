const test = require('node:test');
const assert = require('node:assert/strict');
const stacker = require('../assets/js/toast-stacker.js');

test('toast queue bounds visible count and respects pause-on-hover', () => {
  const q = stacker.createToastQueue(3);
  const t1 = q.push('First', 'info', 1000);
  q.push('Second', 'ok', 1000);
  const t3 = q.push('Third', 'warn', 1000);
  q.push('Fourth', 'error', 1000);
  assert.equal(q.list().length, 3);
  assert.equal(q.list().some((x) => x.id === t1.id), false);

  q.setPaused(t3.id, true);
  q.tick(1200);
  assert.deepEqual(q.list().map((x) => x.id), [t3.id]);
});
