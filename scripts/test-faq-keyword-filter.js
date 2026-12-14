const test = require('node:test');
const assert = require('node:assert/strict');
const faq = require('../assets/js/faq-keyword-filter.js');

test('FAQ keyword filter matches questions/answers and expand/collapse-all updates open state', () => {
  const res = faq.filterFaqItems([
    { question: 'How to submit?', answer: 'Open a PR' },
    { question: 'Offline mode?', answer: 'Uses Service Worker' }
  ], 'service');
  assert.equal(res[0].visible, false);
  assert.equal(res[1].visible, true);

  const nodes = [{ open: false }, { open: false }];
  assert.equal(faq.setAllExpanded(nodes, true), 2);
  assert.equal(nodes[0].open, true);
});
