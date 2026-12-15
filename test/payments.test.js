import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountPayments } from '../src/payments/routes.js';
import * as store from '../src/payments/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountPayments(router);
});

test('creates and reads a payment', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/payments/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown payment', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/payments/nope' });
  assert.equal(got.status, 404);
});
