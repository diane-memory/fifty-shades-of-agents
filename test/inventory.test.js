import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountInventory } from '../src/inventory/routes.js';
import * as store from '../src/inventory/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountInventory(router);
});

test('creates and reads a stockItem', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: "x", qty: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown stockItem', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/inventory/nope' });
  assert.equal(got.status, 404);
});

test('deletes a stockItem, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: "x", qty: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/inventory/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown stockItem', async () => {
  const gone = await router.handle({ method: 'DELETE', path: '/api/inventory/nope' });
  assert.equal(gone.status, 404);
});

test('reserves stock by lowering qty', async () => {
  await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p1', qty: 10 } });
  const res = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 4 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.qty, 6);
  const again = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 6 } });
  assert.equal(again.body.qty, 0);
});

test('answers 409 when there is not enough stock, leaving qty unchanged', async () => {
  await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p2', qty: 3 } });
  const res = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p2', qty: 4 } });
  assert.equal(res.status, 409);
  const list = await router.handle({ method: 'GET', path: '/api/inventory', query: {} });
  assert.equal(list.body.items[0].qty, 3);
});

test('answers 404 when reserving an unknown product', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'nope', qty: 1 } });
  assert.equal(res.status, 404);
});

test('answers 400 for a missing productId or a non-positive qty', async () => {
  const noProduct = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { qty: 1 } });
  assert.equal(noProduct.status, 400);
  const zero = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 0 } });
  assert.equal(zero.status, 400);
});

test('paginates the inventory list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p' + i, qty: i } });
  const first = await router.handle({ method: 'GET', path: '/api/inventory', query: {} });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  assert.equal(second.body.total, 25);
  const capped = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});
