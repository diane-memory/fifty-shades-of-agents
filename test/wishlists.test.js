import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountWishlists } from '../src/wishlists/routes.js';
import * as store from '../src/wishlists/store.js';

let router;
beforeEach(() => {
  store.reset();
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

test('answers 404 for an unknown wishlist', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/wishlists/nope' });
  assert.equal(got.status, 404);
});

test('deletes a wishlist with 204, then 404 when missing', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'x', productIds: [] } });
  const del = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(del.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/wishlists/' + made.body.id });
  assert.equal(again.status, 404);
});

test('paginates the wishlist list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/wishlists', body: { userId: 'u' + i, productIds: [] } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/wishlists' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/wishlists', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/wishlists', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});
