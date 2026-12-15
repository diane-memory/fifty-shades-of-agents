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

function deliveredOrder(daysAgo) {
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
  return orders.create({ userId: 'u', items: [], total: 100, status: 'delivered', createdAt });
}

test('opens a return for a delivered order within 30 days', async () => {
  const order = deliveredOrder(5);
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 201);
});

test('refuses a return for an order that is not delivered', async () => {
  const order = orders.create({ userId: 'u', items: [], total: 100, status: 'shipped', createdAt: new Date().toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 409);
});

test('refuses a return for a delivered order older than 30 days', async () => {
  const order = deliveredOrder(31);
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  assert.equal(made.status, 409);
});

test('answers 404 when the order does not exist', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: 'nope', reason: 'x' } });
  assert.equal(made.status, 404);
});

test('creates and reads a returnRequest', async () => {
  const order = deliveredOrder(1);
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('pages the return list with limit and offset', async () => {
  const order = deliveredOrder(1);
  for (const reason of ['a', 'b', 'c']) {
    await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((r) => r.reason), ['b', 'c']);
});

test('answers 404 for an unknown returnRequest', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/returns/nope' });
  assert.equal(got.status, 404);
});

test('deletes a return request, then answers 404 for it', async () => {
  const order = deliveredOrder(1);
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: order.id, reason: 'x' } });
  const del = await router.handle({ method: 'DELETE', path: '/api/returns/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/returns/' + made.body.id });
  assert.equal(again.status, 404);
});
