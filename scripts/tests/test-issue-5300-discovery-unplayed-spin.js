'use strict';
/**
 * WCAG 2.2 AA Stylesheet Contract & Accessibility Suite
 * Issue #5300 - features/discovery-unplayed-spin_pratikadamas
 * Pure Node.js node:test | Zero external dependencies | Zero emojis
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const CSS_PATH = path.join(ROOT, 'features/discovery-unplayed-spin_pratikadamas', 'feature.css');
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const EXTERNAL_CDN_RE = /https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i;

test('feature.css exists for discovery-unplayed-spin', () => {
  assert.equal(fs.existsSync(CSS_PATH), true);
});

test('feature.css contains prefers-reduced-motion override', () => {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
});

test('feature.css contains forced-colors active high-contrast rules', () => {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  assert.match(css, /forced-colors\s*:\s*active/);
});

test('feature.css contains :focus-visible keyboard ring rules', () => {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  assert.match(css, /:focus-visible/);
});

test('feature.css enforces minimum 44px touch target sizing', () => {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  assert.match(css, /44px/);
});

test('feature.css contains zero external CDN URLs or Unicode emojis', () => {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  assert.equal(EXTERNAL_CDN_RE.test(css), false);
  assert.equal(EMOJI_RE.test(css), false);
});
