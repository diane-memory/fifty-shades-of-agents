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

test('pages the refund list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/refunds', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 2);
  assert.equal(page.body.items[0].id, '2');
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

test('answers 400 with the field when paymentId or amount is missing', async () => {
  const noAmount = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x' } });
  assert.equal(noAmount.status, 400);
  assert.equal(noAmount.body.field, 'amount');
  const noPayment = await router.handle({ method: 'POST', path: '/api/refunds', body: { amount: 1 } });
  assert.equal(noPayment.status, 400);
  assert.equal(noPayment.body.field, 'paymentId');
});

test('answers 400 with the field when a value has the wrong type', async () => {
  const bad = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: '5' } });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.field, 'amount');
});

test('deletes a refund and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: "x", amount: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/refunds/' + made.body.id });
  assert.equal(again.status, 404);
});
