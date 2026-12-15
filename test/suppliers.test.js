import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSuppliers } from '../src/suppliers/routes.js';
import * as store from '../src/suppliers/store.js';
import * as products from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  products.reset();
  router = createRouter();
  mountSuppliers(router);
});

test('paginates the supplier list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 's' + i + '@x.test' } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/suppliers' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('creates and reads a supplier', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope' });
  assert.equal(got.status, 404);
});

test('deletes a supplier, then 404s on the same id', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 404);
});

test('lists the products of a supplier', async () => {
  const sup = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'a', email: 'a@x.test' } });
  const other = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'b', email: 'b@x.test' } });
  products.create({ name: 'p1', supplierId: sup.body.id });
  products.create({ name: 'p2', supplierId: sup.body.id });
  products.create({ name: 'p3', supplierId: other.body.id });
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + sup.body.id + '/products' });
  assert.equal(got.status, 200);
  assert.equal(got.body.total, 2);
  assert.deepEqual(got.body.items.map((p) => p.name), ['p1', 'p2']);
});

test('answers 404 for the products of an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope/products' });
  assert.equal(got.status, 404);
});
