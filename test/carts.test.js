import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCarts } from '../src/carts/routes.js';
import * as store from '../src/carts/store.js';
import * as products from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  products.reset();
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

test('totals a cart from product prices in cents times quantity', async () => {
  const shoe = products.create({ name: 'shoe', price: 1250 });
  const sock = products.create({ name: 'sock', price: 300 });
  const made = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'u1', items: [
    { productId: shoe.id, qty: 2 },
    { productId: sock.id, qty: 3 },
  ] } });
  const got = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id + '/total' });
  assert.equal(got.status, 200);
  assert.equal(got.body.total, '$34.00');
});

test('answers 400 when the cart holds an unknown product', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'u1', items: [{ productId: 'ghost', qty: 1 }] } });
  const got = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id + '/total' });
  assert.equal(got.status, 400);
});

test('answers 404 for the total of an unknown cart', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/carts/nope/total' });
  assert.equal(got.status, 404);
});

test('pages the cart list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/carts', body: { userId: 'u' + i, items: [] } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/carts', query: { limit: '2', offset: '3' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 25);
  assert.deepEqual(page.body.items.map((c) => c.userId), ['u3', 'u4']);
  const def = await router.handle({ method: 'GET', path: '/api/carts' });
  assert.equal(def.body.items.length, 20);
  const big = await router.handle({ method: 'GET', path: '/api/carts', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('answers 404 for an unknown cart', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/carts/nope' });
  assert.equal(got.status, 404);
});

test('deletes a cart and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/carts', body: { userId: "x", items: [] } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/carts/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/carts/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/carts/' + made.body.id });
  assert.equal(got.status, 404);
});
