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

test('lists the products a supplier lists, skipping unknown ids', async () => {
  const p1 = products.create({ name: 'a' });
  const p2 = products.create({ name: 'b' });
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'x', email: 'x', productIds: [p1.id, 'missing', p2.id] } });
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id + '/products' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body.map((r) => r.id), [p1.id, p2.id]);
});

test('answers 404 for products of an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope/products' });
  assert.equal(got.status, 404);
});

test('answers an empty list when the supplier lists no products', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 'x', email: 'x' } });
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id + '/products' });
  assert.deepEqual(got.body, []);
});

test('deletes a supplier with 204, then answers 404', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  const del = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/suppliers/' + made.body.id });
  assert.equal(again.status, 404);
});
