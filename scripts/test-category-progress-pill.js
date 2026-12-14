const test = require('node:test');
const assert = require('node:assert/strict');
const prog = require('../assets/js/category-progress-pill.js');

test('category progress pill computes Played X / Y and percentage safely', () => {
  const games = [
    { slug: 'a', category: 'puzzle' },
    { slug: 'b', category: 'puzzle' },
    { slug: 'c', category: 'arcade' }
  ];
  const res = prog.computeCategoryProgress(games, ['a', 'c'], 'puzzle');
  assert.equal(res.played, 1);
  assert.equal(res.total, 2);
  assert.equal(res.percent, 50);
  assert.equal(res.label, 'Played 1 / 2 Games in puzzle');

  const empty = prog.computeCategoryProgress([], [], 'simulation');
  assert.equal(empty.percent, 0);
});
