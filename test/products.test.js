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
  assert.deepEqual(hit.body.map((p) => p.name), ['Red Mug']);
  const none = await router.handle({ method: 'GET', path: '/api/products', query: { q: 'zzz' } });
  assert.deepEqual(none.body, []);
  const all = await router.handle({ method: 'GET', path: '/api/products' });
  assert.equal(all.body.length, 2);
});
