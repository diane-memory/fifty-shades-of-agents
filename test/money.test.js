import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatPrice, toCents, sum } from '../src/shared/money.js';

test('formats integer cents as dollars', () => {
  assert.equal(formatPrice(1250), '$12.50');
  assert.equal(formatPrice(5), '$0.05');
});

test('converts dollars to integer cents', () => {
  assert.equal(toCents(12.5), 1250);
  assert.equal(toCents(0.1 + 0.2), 30);
});

test('sums cents exactly', () => {
  assert.equal(sum([1250, 5, 100]), 1355);
});
