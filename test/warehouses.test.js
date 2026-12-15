import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWarehouses } from '../src/warehouses/routes.js';
import * as store from '../src/warehouses/store.js';
import * as inventory from '../src/inventory/store.js';

let router;
beforeEach(() => {
  store.reset();
  inventory.reset();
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

test('reports stock held in a warehouse against its capacity', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'x', city: 'x', capacity: 100 } });
  const other = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'y', city: 'y', capacity: 10 } });
  inventory.create({ productId: 'p1', qty: 30, warehouseId: made.body.id });
  inventory.create({ productId: 'p2', qty: 20, warehouseId: made.body.id });
  inventory.create({ productId: 'p3', qty: 5, warehouseId: other.body.id });
  inventory.create({ productId: 'p4', qty: 99 });

  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id + '/usage' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, {
    warehouseId: made.body.id,
    capacity: 100,
    stored: 50,
    remaining: 50,
    utilization: 0.5,
  });
});

test('deletes a warehouse and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'x', city: 'x', capacity: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/warehouses/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/warehouses/' + made.body.id });
  assert.equal(again.status, 404);
});

test('pages the warehouse list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/warehouses', body: { name: 'n' + i, city: 'c', capacity: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/warehouses', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
  assert.equal(page.body.items[0].name, 'n2');
});

test('answers 404 for usage of an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope/usage' });
  assert.equal(got.status, 404);
});

test('answers 404 for an unknown warehouse', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/warehouses/nope' });
  assert.equal(got.status, 404);
});
