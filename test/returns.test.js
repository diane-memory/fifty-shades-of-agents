import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReturns } from '../src/returns/routes.js';
import * as store from '../src/returns/store.js';
import * as orders from '../src/orders/store.js';

const DAY_MS = 24 * 60 * 60 * 1000;

let router;
beforeEach(() => {
  store.reset();
  orders.reset();
  router = createRouter();
  mountReturns(router);
});

/** Stores an order and answers its id. */
function addOrder(fields) {
  return orders.create({ userId: 'u', items: [], total: 1, ...fields }).id;
}

test('opens a return for a delivered order within 30 days', async () => {
  const orderId = addOrder({ status: 'delivered', createdAt: new Date(Date.now() - 10 * DAY_MS).toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId, reason: 'x' } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown returnRequest', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/returns/nope' });
  assert.equal(got.status, 404);
});

test('deletes a returnRequest and answers 404 once it is gone', async () => {
  const orderId = addOrder({ status: 'delivered', createdAt: new Date().toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId, reason: 'x' } });
  const removed = await router.handle({ method: 'DELETE', path: '/api/returns/' + made.body.id });
  assert.equal(removed.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/returns/' + made.body.id });
  assert.equal(again.status, 404);
});

test('refuses a return for an unknown order', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: 'nope', reason: 'x' } });
  assert.equal(made.status, 404);
});

test('refuses a return for an order that is not delivered', async () => {
  const orderId = addOrder({ status: 'shipped', createdAt: new Date().toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId, reason: 'x' } });
  assert.equal(made.status, 409);
  assert.equal(store.list().length, 0);
});

test('refuses a return more than 30 days after the order', async () => {
  const orderId = addOrder({ status: 'delivered', createdAt: new Date(Date.now() - 31 * DAY_MS).toISOString() });
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId, reason: 'x' } });
  assert.equal(made.status, 409);
  assert.equal(store.list().length, 0);
});

test('paginates the returnRequest list', async () => {
  const orderId = addOrder({ status: 'delivered', createdAt: new Date().toISOString() });
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/returns', body: { orderId, reason: 'r' + i } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/returns' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});
