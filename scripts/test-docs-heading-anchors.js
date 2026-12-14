const test = require('node:test');
const assert = require('node:assert/strict');
const anchors = require('../assets/js/docs-heading-anchors.js');

test('docs heading anchors slugify, disambiguate duplicates, and build permalinks', () => {
  assert.equal(anchors.slugify('Getting Started!'), 'getting-started');
  const ids = anchors.assignUniqueIds([
    { textContent: 'Setup' },
    { textContent: 'Setup' },
    { id: 'custom-id', textContent: 'Ignored' }
  ]);
  assert.deepEqual(ids, ['setup', 'setup-1', 'custom-id']);
  assert.equal(anchors.buildPermalink('https://example.com/docs#old', 'setup-1'), 'https://example.com/docs#setup-1');
});
