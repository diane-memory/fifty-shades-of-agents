import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountInvoices } from '../src/invoices/routes.js';
import * as store from '../src/invoices/store.js';
import * as orders from '../src/orders/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountInvoices(router);
});

test('creates and reads a invoice', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: "x", amount: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/invoices/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown invoice', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/invoices/nope' });
  assert.equal(got.status, 404);
});

test('creates an invoice from an order at the order total', async () => {
  orders.reset();
  const order = orders.create({ userId: 'u1', items: [], total: 4200 });
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: { orderId: order.id } });
  assert.equal(made.status, 201);
  assert.equal(made.body.orderId, order.id);
  assert.equal(made.body.amount, 4200);
});

test('answers 404 when creating an invoice from an unknown order', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: { orderId: 'nope' } });
  assert.equal(made.status, 404);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x' } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'amount');

  const wrong = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x', amount: '5' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'amount');
});

test('answers 400 when from-order has no orderId', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: {} });
  assert.equal(made.status, 400);
});

test('pages the invoice list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x', amount: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/invoices', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('defaults the invoice page size to 20 and caps it at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x', amount: 1 } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/invoices' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const capped = await router.handle({ method: 'GET', path: '/api/invoices', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('deletes an invoice and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'x', amount: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/invoices/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(again.status, 404);
});
