const test = require('node:test');
const assert = require('node:assert/strict');
const search = require('../assets/js/structured-search-hints.js');

test('parseSearchQuery extracts tag:, author:, and quoted phrases and filters games', () => {
  const parsed = search.parseSearchQuery('tag:puzzle author:babin "tile slide"');
  assert.deepEqual(parsed.tags, ['puzzle']);
  assert.deepEqual(parsed.authors, ['babin']);
  assert.deepEqual(parsed.phrases, ['tile slide']);

  const g1 = { title: 'Tile Slide', category: 'puzzle', github: 'Babin123456', description: 'Sliding grid' };
  const g2 = { title: 'Orbit Snap', category: 'arcade', github: 'Babin123456', description: 'Orbital timing' };
  assert.equal(search.matchesGame(g1, parsed), true);
  assert.equal(search.matchesGame(g2, parsed), false);
});
