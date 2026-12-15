import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCarts } from '../src/carts/routes.js';
import * as store from '../src/carts/store.js';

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
