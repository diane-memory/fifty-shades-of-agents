import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatPrice, toCents, sum } from '../src/shared/money.js';

test('formats integer cents as dollars', () => {
  assert.equal(formatPrice(1250), '$12.50');
  assert.equal(formatPrice(5), '$0.05');
  assert.equal(formatPrice(0), '$0.00');
});

test('converts dollars to integer cents', () => {
  assert.equal(toCents(12.5), 1250);
  assert.equal(toCents(0.1 + 0.2), 30);
  assert.equal(toCents(19.99), 1999);
});

test('sums amounts', () => {
  assert.equal(sum([100, 250, 5]), 355);
  assert.equal(sum([]), 0);
});
