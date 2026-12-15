import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountProducts } from '../src/products/routes.js';
import * as store from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountProducts(router);
});

test('creates and reads a product', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/products', body: { name: "x", price: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/products/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the product list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/products', body: { name: 'p' + i, price: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/products', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((p) => p.name), ['p1', 'p2']);
});

test('searches product names case-insensitively with q', async () => {
  for (const name of ['Red Apple', 'green pear', 'APPLE juice', 'Banana']) {
    await router.handle({ method: 'POST', path: '/api/products', body: { name, price: 1 } });
  }
  const found = await router.handle({ method: 'GET', path: '/api/products', query: { q: 'apple' } });
  assert.equal(found.status, 200);
  assert.equal(found.body.total, 2);
  assert.deepEqual(found.body.items.map((p) => p.name), ['Red Apple', 'APPLE juice']);
});

test('deletes a product, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/products', body: { name: 'x', price: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(again.status, 404);
});

test('answers 404 for an unknown product', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/products/nope' });
  assert.equal(got.status, 404);
});
