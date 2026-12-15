import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCarts } from '../src/carts/routes.js';
import * as store from '../src/carts/store.js';
import * as products from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountCarts(router);
});

test('creates and reads a cart', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: "x", items: [] } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown cart', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/carts/nope' });
  assert.equal(got.status, 404);
});

test('deletes a cart, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'x', items: [] } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/carts/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id });
  assert.equal(again.status, 404);
  const twice = await router.handle({ method: 'DELETE', path: '/api/carts/' + made.body.id });
  assert.equal(twice.status, 404);
});

test('totals a cart as price times quantity, formatted', async () => {
  products.reset();
  const tea = products.create({ name: 'tea', price: 250 });
  const mug = products.create({ name: 'mug', price: 1000 });
  const made = await router.handle({
    method: 'POST',
    path: '/api/carts',
    body: { userId: 'x', items: [{ productId: tea.id, qty: 3 }, { productId: mug.id, qty: 1 }] },
  });
  const total = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id + '/total' });
  assert.equal(total.status, 200);
  assert.deepEqual(total.body, { cents: 1750, total: '$17.50' });
});

test('answers 404 for the total of an unknown cart', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/carts/nope/total' });
  assert.equal(got.status, 404);
});

test('paginates the cart list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'u' + i, items: [] } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/carts', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((r) => r.userId), ['u1', 'u2']);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/carts', body: { items: [] } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'userId');

  const wrong = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'x', items: 'none' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'items');
});
