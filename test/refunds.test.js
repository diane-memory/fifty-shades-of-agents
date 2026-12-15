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

test('creates and reads a refund', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/refunds/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the refund list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: 'x', amount: i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/refunds', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((r) => r.amount), [1, 2]);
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

test('refuses a refund larger than what is left of its payment (409)', async () => {
  const payment = payments.create({ invoiceId: 'i1', amount: 100 });
  const first = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 60 } });
  assert.equal(first.status, 201);
  const over = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 50 } });
  assert.equal(over.status, 409);
  assert.equal(store.list().length, 1);
});

test('allows refunds that together use up the payment exactly', async () => {
  const payment = payments.create({ invoiceId: 'i1', amount: 100 });
  const a = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 60 } });
  const b = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 40 } });
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);
  const extra = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: payment.id, amount: 1 } });
  assert.equal(extra.status, 409);
});

test('a refund on one payment does not count against another', async () => {
  const p1 = payments.create({ invoiceId: 'i1', amount: 100 });
  const p2 = payments.create({ invoiceId: 'i2', amount: 100 });
  await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: p1.id, amount: 100 } });
  const other = await router.handle({ method: 'POST', path: '/api/refunds', body: { paymentId: p2.id, amount: 100 } });
  assert.equal(other.status, 201);
});
