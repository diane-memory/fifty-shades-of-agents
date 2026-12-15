import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendError } from '../src/shared/http.js';

test('sendError answers error with its field when a field is given', () => {
  const res = { status: 0, body: null };
  sendError(res, 409, 'email already in use', 'email');
  assert.equal(res.status, 409);
  assert.deepEqual(res.body, { error: 'email already in use', field: 'email' });
});

test('sendError answers error alone when no field is given', () => {
  const res = { status: 0, body: null };
  sendError(res, 404, 'not found');
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { error: 'not found' });
});
