import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountInvoices } from '../src/invoices/routes.js';
import * as store from '../src/invoices/store.js';
import * as orders from '../src/orders/store.js';

let router;
beforeEach(() => {
  store.reset();
  orders.reset();
  router = createRouter();
  mountInvoices(router);
});

test('creates an invoice from an order, with the order total as amount', async () => {
  const order = orders.create({ userId: 'u', items: [], total: 1250 });
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: { orderId: order.id } });
  assert.equal(made.status, 201);
  assert.equal(made.body.orderId, order.id);
  assert.equal(made.body.amount, 1250);
});

test('answers 404 when creating an invoice from an unknown order', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: { orderId: 'nope' } });
  assert.equal(made.status, 404);
});

test('answers 400 when creating an invoice from an order without orderId', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices/from-order', body: {} });
  assert.equal(made.status, 400);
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

test('deletes an invoice with 204, then 404 when it is missing', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'o1', amount: 500 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/invoices/' + made.body.id });
  assert.equal(again.status, 404);
});

test('paginates the invoice list with limit and offset, reporting the total', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'o' + i, amount: i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/invoices', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((row) => row.orderId), ['o1', 'o2']);
});

test('defaults to 20 items per page', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/invoices', body: { orderId: 'o' + i, amount: i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/invoices' });
  assert.equal(page.body.items.length, 20);
  assert.equal(page.body.total, 25);
});
