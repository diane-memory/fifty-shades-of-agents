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

test('pages the order list with limit and offset', async () => {
  for (const userId of ['a', 'b', 'c']) {
    await router.handle({ method: 'POST', path: '/api/orders', body: { userId, items: [], total: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/orders', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((o) => o.userId), ['b', 'c']);
});

test('answers 404 for an unknown order', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/orders/nope' });
  assert.equal(got.status, 404);
});

test('deletes an order and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: "x", items: [], total: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/orders/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/orders/' + made.body.id });
  assert.equal(again.status, 404);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: [] } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'total');

  const wrong = await router.handle({ method: 'POST', path: '/api/orders', body: { userId: 'x', items: {}, total: 1 } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'items');
});
