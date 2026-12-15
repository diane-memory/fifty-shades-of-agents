import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountRefunds } from '../src/refunds/routes.js';
import * as store from '../src/refunds/store.js';
import * as payments from '../src/payments/store.js';

let router;
beforeEach(() => {
  store.reset();
  payments.reset();
  router = createRouter();
  mountRefunds(router);
});

test('paginates the refund list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/refunds', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('answers 400 with the field when a required refund field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x' } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'amount');
  const wrong = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: '5' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'amount');
});

test('refuses a refund that exceeds what is left of its payment', async () => {
  const payment = payments.create({ invoiceId: 'i', amount: 100 });
  const first = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 60 } });
  assert.equal(first.status, 201);
  const over = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 50 } });
  assert.equal(over.status, 409);
  const rest = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 40 } });
  assert.equal(rest.status, 201);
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

test('deletes a refund with 204, then 404 when missing', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: 1 } });
  const del = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(again.status, 404);
});
