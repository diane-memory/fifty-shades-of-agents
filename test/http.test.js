import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendError } from '../src/shared/http.js';

test('sendError answers { error } without a field', () => {
  const res = {};
  sendError(res, 404, 'product not found');
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: 'product not found' });
});

test('sendError answers { error, field } when a field is named', () => {
  const res = {};
  sendError(res, 400, 'missing name', 'name');
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'missing name', field: 'name' });
});
