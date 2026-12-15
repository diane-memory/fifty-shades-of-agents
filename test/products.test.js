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
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/products', body: { name: 'p' + i, price: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/products', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 2);
  assert.equal(page.body.items[0].name, 'p1');
});

test('searches products by name, ignoring case', async () => {
  await router.handle({ method: 'POST', path: '/api/products', body: { name: 'Blue Mug', price: 1 } });
  await router.handle({ method: 'POST', path: '/api/products', body: { name: 'Red Plate', price: 1 } });
  await router.handle({ method: 'POST', path: '/api/products', body: { name: 'mugshot poster', price: 1 } });
  const found = await router.handle({ method: 'GET', path: '/api/products', query: { q: 'MUG' } });
  assert.equal(found.status, 200);
  assert.equal(found.body.total, 2);
  assert.deepEqual(found.body.items.map((p) => p.name), ['Blue Mug', 'mugshot poster']);
});

test('answers 404 for an unknown product', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/products/nope' });
  assert.equal(got.status, 404);
});

test('deletes a product and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/products', body: { name: "x", price: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(again.status, 404);
});
