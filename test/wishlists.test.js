import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWishlists } from '../src/wishlists/routes.js';
import * as store from '../src/wishlists/store.js';
import * as carts from '../src/carts/store.js';

let router;
beforeEach(() => {
  store.reset();
  carts.reset();
  router = createRouter();
  mountWishlists(router);
});

test('creates and reads a wishlist', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: "x", productIds: [] } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('moves every product into the cart with qty 1 and empties the wishlist', async () => {
  carts.reset();
  const cart = carts.create({ userId: 'u1', items: [{ productId: 'p0', qty: 4 }] });
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: ['p1', 'p2'] } });
  const moved = await router.handle({ method: 'POST', path: '/api/wishlists/' + made.body.id + '/move-to-cart', body: { cartId: cart.id } });
  assert.equal(moved.status, 200);
  assert.deepEqual(cart.items, [
    { productId: 'p0', qty: 4 },
    { productId: 'p1', qty: 1 },
    { productId: 'p2', qty: 1 },
  ]);
  assert.deepEqual(store.get(made.body.id).productIds, []);
});

test('answers 404 when moving to an unknown cart', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: ['p1'] } });
  const moved = await router.handle({ method: 'POST', path: '/api/wishlists/' + made.body.id + '/move-to-cart', body: { cartId: 'nope' } });
  assert.equal(moved.status, 404);
  assert.deepEqual(store.get(made.body.id).productIds, ['p1']);
});

test('deletes a wishlist with 204, then answers 404', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: [] } });
  const removed = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(removed.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(again.status, 404);
  assert.equal(store.get(made.body.id), null);
});

test('answers 404 for an unknown wishlist', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/nope' });
  assert.equal(got.status, 404);
});

test('pages the wishlists with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'x', productIds: [] } });
  }
  const got = await router.handle({ method: 'GET', path: '/api/wishlists', query: { limit: '2', offset: '2' } });
  assert.equal(got.status, 200);
  assert.equal(got.body.total, 3);
  assert.equal(got.body.items.length, 1);
});
