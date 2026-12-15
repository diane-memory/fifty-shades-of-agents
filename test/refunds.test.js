import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountRefunds } from '../src/refunds/routes.js';
import * as store from '../src/refunds/store.js';
import * as payments from '../src/payments/store.js';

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

test('refuses a refund larger than what is left of its payment', async () => {
  payments.reset();
  const pay = payments.create({ invoiceId: '1', amount: 100 });
  const first = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: pay.id, amount: 60 } });
  assert.equal(first.status, 201);
  const over = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: pay.id, amount: 50 } });
  assert.equal(over.status, 409);
  const rest = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: pay.id, amount: 40 } });
  assert.equal(rest.status, 201);
});

test('deletes a refund and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: "x", amount: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(again.status, 404);
});
