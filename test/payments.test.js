import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountPayments } from '../src/payments/routes.js';
import * as store from '../src/payments/store.js';
import * as invoices from '../src/invoices/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountPayments(router);
});

test('deletes a payment, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: "x", amount: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/payments/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/payments/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown payment', async () => {
  const gone = await router.handle({ method: 'DELETE', path: '/api/payments/nope' });
  assert.equal(gone.status, 404);
});

test('a payment for the full invoice amount marks the invoice paid', async () => {
  invoices.reset();
  const invoice = invoices.create({ orderId: '1', amount: 500 });
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: invoice.id, amount: 500 } });
  assert.equal(made.status, 201);
  assert.equal(invoices.get(invoice.id).paid, true);
});

test('a partial payment leaves the invoice unpaid', async () => {
  invoices.reset();
  const invoice = invoices.create({ orderId: '1', amount: 500 });
  await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: invoice.id, amount: 200 } });
  assert.notEqual(invoices.get(invoice.id).paid, true);
});

test('creates and reads a payment', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/payments/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates payments with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/payments', body: { invoiceId: 'i' + i, amount: 1 } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/payments', query: {} });
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/payments', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/payments', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('answers 404 for an unknown payment', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/payments/nope' });
  assert.equal(got.status, 404);
});
