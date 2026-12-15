import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSuppliers } from '../src/suppliers/routes.js';
import * as store from '../src/suppliers/store.js';
import * as products from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountSuppliers(router);
});

test('creates and reads a supplier', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('pages the supplier list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 'e' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((s) => s.name), ['s1', 's2']);
});

test('defaults to 20 items and caps limit at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 'e' + i } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/suppliers' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const big = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('deletes a supplier, then it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'y', email: 'y' } });
  const del = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(del.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown supplier', async () => {
  const del = await router.handle({ method: 'DELETE', path: '/api/suppliers/nope' });
  assert.equal(del.status, 404);
});

test('answers 404 for an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope' });
  assert.equal(got.status, 404);
});

test('lists the products of a supplier', async () => {
  products.reset();
  const p1 = products.create({ name: 'a', price: 100 });
  products.create({ name: 'b', price: 200 });
  const p3 = products.create({ name: 'c', price: 300 });
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'x', email: 'x', productIds: [p1.id, p3.id] } });
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id + '/products' });
  assert.equal(got.status, 200);
  assert.equal(got.body.total, 2);
  assert.deepEqual(got.body.items.map((p) => p.name), ['a', 'c']);
});

test('answers 404 for the products of an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope/products' });
  assert.equal(got.status, 404);
});
