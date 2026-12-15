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

test('pages GET /api/products with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/products', body: { name: 'p' + i, price: 1 } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/products', query: {} });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/products', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  assert.equal(second.body.items[0].name, 'p20');
  const capped = await router.handle({ method: 'GET', path: '/api/products', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('answers 404 for an unknown product', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/products/nope' });
  assert.equal(got.status, 404);
});

test('deletes a product and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/products', body: { name: "x", price: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/products/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/products/' + made.body.id });
  assert.equal(again.status, 404);
});

test('searches products by name, case-insensitively', async () => {
  await router.handle({ method: 'POST', path: '/api/products', body: { name: 'Red Mug', price: 1 } });
  await router.handle({ method: 'POST', path: '/api/products', body: { name: 'Blue Plate', price: 2 } });
  const hit = await router.handle({ method: 'GET', path: '/api/products', query: { q: 'mUg' } });
  assert.equal(hit.status, 200);
  assert.deepEqual(hit.body.items.map((p) => p.name), ['Red Mug']);
  const none = await router.handle({ method: 'GET', path: '/api/products', query: { q: 'zzz' } });
  assert.deepEqual(none.body.items, []);
  const all = await router.handle({ method: 'GET', path: '/api/products' });
  assert.equal(all.body.items.length, 2);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/products', body: { price: 100 } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'name');

  const wrong = await router.handle({ method: 'POST', path: '/api/products', body: { name: 'x', price: '100' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'price');
});
