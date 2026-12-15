import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountOrders } from '../src/orders/routes.js';
import * as store from '../src/orders/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountOrders(router);
});

test('creates and reads a order', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: "x", items: [], total: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/orders/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown order', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/orders/nope' });
  assert.equal(got.status, 404);
});

test('moves an order pending -> paid -> shipped -> delivered', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [], total: 1 } });
  const path = '/api/orders/' + made.body.id + '/status';
  for (const status of ['paid', 'shipped', 'delivered']) {
    const moved = await router.handle({ method: 'POST', path, body: { status } });
    assert.equal(moved.status, 200);
    assert.equal(moved.body.status, status);
  }
});

test('answers 409 for a skipped or backward status move', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [], total: 1 } });
  const path = '/api/orders/' + made.body.id + '/status';
  const skipped = await router.handle({ method: 'POST', path, body: { status: 'shipped' } });
  assert.equal(skipped.status, 409);
  await router.handle({ method: 'POST', path, body: { status: 'paid' } });
  const backward = await router.handle({ method: 'POST', path, body: { status: 'pending' } });
  assert.equal(backward.status, 409);
});

test('answers 404 when changing the status of an unknown order', async () => {
  const moved = await router.handle({ method: 'POST', path: '/api/orders/nope/status', body: { status: 'paid' } });
  assert.equal(moved.status, 404);
});

test('deletes an order with 204, then answers 404', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [], total: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/orders/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/orders/' + made.body.id });
  assert.equal(again.status, 404);
});

test('paginates the order list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [], total: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/orders', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});
