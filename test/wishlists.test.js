import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWishlists } from '../src/wishlists/routes.js';
import * as store from '../src/wishlists/store.js';
import * as carts from '../src/carts/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountWishlists(router);
});

test('moves wishlist products into a cart and empties the wishlist', async () => {
  carts.reset();
  const cart = carts.create({ userId: 'u1', items: [] });
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: ['p1', 'p2'] } });
  const res = await router.handle({ method: 'POST', path: '/api/wishlists/' + made.body.id + '/move-to-cart', body: { cartId: cart.id } });
  assert.equal(res.status, 200);
  assert.deepEqual(cart.items, [{ productId: 'p1', qty: 1 }, { productId: 'p2', qty: 1 }]);
  assert.deepEqual(store.get(made.body.id).productIds, []);
});

test('answers 404 when moving to an unknown cart or from an unknown wishlist', async () => {
  carts.reset();
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: ['p1'] } });
  const noCart = await router.handle({ method: 'POST', path: '/api/wishlists/' + made.body.id + '/move-to-cart', body: { cartId: 'nope' } });
  assert.equal(noCart.status, 404);
  const noList = await router.handle({ method: 'POST', path: '/api/wishlists/nope/move-to-cart', body: { cartId: 'nope' } });
  assert.equal(noList.status, 404);
});

test('creates and reads a wishlist', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: "x", productIds: [] } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown wishlist', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/nope' });
  assert.equal(got.status, 404);
});

test('answers 400 with the field when userId or productIds is missing', async () => {
  const noList = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'x' } });
  assert.equal(noList.status, 400);
  assert.equal(noList.body.field, 'productIds');
  const noUser = await router.handle({ method: 'POST', path: '/api/wishlists', body: { productIds: [] } });
  assert.equal(noUser.status, 400);
  assert.equal(noUser.body.field, 'userId');
});

test('answers 400 with the field when productIds is not an array', async () => {
  const bad = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'x', productIds: 'p1' } });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.field, 'productIds');
});

test('deletes a wishlist, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u1', productIds: [] } });
  const del = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/' + made.body.id });
  assert.equal(got.status, 404);
});

test('pages the wishlist list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) store.create({ userId: 'u' + i, productIds: [] });
  const page = await router.handle({ method: 'GET', path: '/api/wishlists', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.equal(page.body.items.length, 2);
  const capped = await router.handle({ method: 'GET', path: '/api/wishlists', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 5);
});
