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
