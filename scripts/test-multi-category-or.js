const test = require('node:test');
const assert = require('node:assert/strict');
const multi = require('../assets/js/multi-category-or.js');

test('multi-category OR filter toggles categories and returns union of matching games', () => {
  let sel = new Set();
  sel = multi.toggleCategory(sel, 'arcade');
  sel = multi.toggleCategory(sel, 'puzzle');
  assert.equal(sel.size, 2);

  const games = [
    { title: 'A', category: 'arcade' },
    { title: 'B', category: 'puzzle' },
    { title: 'C', category: 'rhythm' }
  ];
  const filtered = multi.filterByUnion(games, sel);
  assert.deepEqual(filtered.map((g) => g.title), ['A', 'B']);

  sel = multi.toggleCategory(sel, 'all');
  assert.equal(multi.filterByUnion(games, sel).length, 3);
});
