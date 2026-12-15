import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountRefunds } from '../src/refunds/routes.js';
import * as store from '../src/refunds/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountRefunds(router);
});

test('creates and reads a refund', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/refunds/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown refund', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/refunds/nope' });
  assert.equal(got.status, 404);
});

test('deletes a refund, then it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: "x", amount: 1 } });
  const del = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(del.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/refunds/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown refund', async () => {
  const del = await router.handle({ method: 'DELETE', path: '/api/refunds/nope' });
  assert.equal(del.status, 404);
});
