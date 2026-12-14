const test = require('node:test');
const assert = require('node:assert/strict');
const spy = require('../assets/js/scroll-spy-navbar.js');

test('resolveActiveSection selects the deepest section above scrollY + offset and updates aria-current', () => {
  const sections = [
    { id: 'hero', top: 0 },
    { id: 'games', top: 400 },
    { id: 'footer', top: 1200 }
  ];
  assert.equal(spy.resolveActiveSection(sections, 0, 96), 'hero');
  assert.equal(spy.resolveActiveSection(sections, 350, 96), 'games');
  assert.equal(spy.resolveActiveSection(sections, 1150, 96), 'footer');

  const attrs = new Map();
  const mockLink = {
    href: '#games',
    setAttribute: (k, v) => attrs.set(k, v),
    removeAttribute: (k) => attrs.delete(k)
  };
  spy.applyAriaCurrent([mockLink], 'games');
  assert.equal(attrs.get('aria-current'), 'page');
  spy.applyAriaCurrent([mockLink], 'footer');
  assert.equal(attrs.has('aria-current'), false);
});
