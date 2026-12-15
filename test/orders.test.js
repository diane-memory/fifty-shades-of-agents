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
  assert.equal(made.body.status, 'pending');
  const id = made.body.id;
  for (const status of ['paid', 'shipped', 'delivered']) {
    const moved = await router.handle({ method: 'POST', path: '/api/orders/' + id + '/status', body: { status } });
    assert.equal(moved.status, 200);
    assert.equal(moved.body.status, status);
  }
});

test('answers 409 for a move that skips a status', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [], total: 1 } });
  const skip = await router.handle({ method: 'POST', path: '/api/orders/' + made.body.id + '/status', body: { status: 'shipped' } });
  assert.equal(skip.status, 409);
  const got = await router.handle({ method: 'GET', path: '/api/orders/' + made.body.id });
  assert.equal(got.body.status, 'pending');
});

test('answers 404 for a status change on an unknown order', async () => {
  const got = await router.handle({ method: 'POST', path: '/api/orders/nope/status', body: { status: 'paid' } });
  assert.equal(got.status, 404);
});
test('deletes an order, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: "x", items: [], total: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/orders/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/orders/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown order', async () => {
  const gone = await router.handle({ method: 'DELETE', path: '/api/orders/nope' });
  assert.equal(gone.status, 404);
});
