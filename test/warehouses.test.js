import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWarehouses } from '../src/warehouses/routes.js';
import * as store from '../src/warehouses/store.js';
import * as inventory from '../src/inventory/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountWarehouses(router);
});

test('creates and reads a warehouse', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: "x", city: "x", capacity: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the warehouse list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'w' + i, city: 'x', capacity: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/warehouses', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((w) => w.name), ['w1', 'w2']);
});

test('answers 404 for an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope' });
  assert.equal(got.status, 404);
});

test('reports usage as the qty stored in the warehouse against its capacity', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: "x", city: "x", capacity: 100 } });
  inventory.reset();
  inventory.create({ sku: 'a', qty: 30, warehouseId: made.body.id });
  inventory.create({ sku: 'b', qty: 12, warehouseId: made.body.id });
  inventory.create({ sku: 'c', qty: 5, warehouseId: 'other' });
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id + '/usage' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, { warehouseId: made.body.id, used: 42, capacity: 100 });
});

test('answers 404 for usage of an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope/usage' });
  assert.equal(got.status, 404);
});

test('deletes a warehouse, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: "x", city: "x", capacity: 1 } });
  const removed = await router.handle({ method: 'DELETE', path: '/api/warehouses/' + made.body.id });
  assert.equal(removed.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown warehouse', async () => {
  const removed = await router.handle({ method: 'DELETE', path: '/api/warehouses/nope' });
  assert.equal(removed.status, 404);
});
