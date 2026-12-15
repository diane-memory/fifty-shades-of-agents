import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReturns } from '../src/returns/routes.js';
import * as store from '../src/returns/store.js';
import * as orders from '../src/orders/store.js';

let router;
beforeEach(() => {
  store.reset();
  orders.reset();
  router = createRouter();
  mountReturns(router);
});

test('pages the returnRequest list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    const order = placeOrder({ status: 'delivered', createdAt: new Date().toISOString() });
    await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'r' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '2', offset: '3' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 25);
  assert.deepEqual(page.body.items.map((r) => r.reason), ['r3', 'r4']);
  const def = await router.handle({ method: 'GET', path: '/api/returns' });
  assert.equal(def.body.items.length, 20);
  const big = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

function placeOrder({ status, createdAt }) {
  const order = orders.create({ userId: 'u1', items: [], total: 100 });
  // Set after create: the store stamps its own createdAt on create, so a value passed in would be overwritten.
  order.createdAt = createdAt;
  return orders.setStatus(order.id, status);
}

test('creates and reads a returnRequest', async () => {
  const order = placeOrder({ status: 'delivered', createdAt: new Date().toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown returnRequest', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/returns/nope' });
  assert.equal(got.status, 404);
});

test('deletes a returnRequest, then answers 404 for it', async () => {
  store.create({ orderId: 'x', reason: 'x' });
  const id = store.list()[0].id;
  const del = await router.handle({ method: 'DELETE', path: '/api/returns/' + id });
  assert.equal(del.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown returnRequest', async () => {
  const del = await router.handle({ method: 'DELETE', path: '/api/returns/nope' });
  assert.equal(del.status, 404);
});

test('refuses a return for an unknown order with 404', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: 'nope', reason: 'x' } });
  assert.equal(made.status, 404);
});

test('refuses a return unless the order is delivered', async () => {
  const order = placeOrder({ status: 'shipped', createdAt: new Date().toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 409);
});

test('refuses a return for an order older than 30 days', async () => {
  const old = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
  const order = placeOrder({ status: 'delivered', createdAt: old });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 409);
});
