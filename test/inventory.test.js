import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountInventory } from '../src/inventory/routes.js';
import * as store from '../src/inventory/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountInventory(router);
});

test('creates and reads a stockItem', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: "x", qty: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown stockItem', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/inventory/nope' });
  assert.equal(got.status, 404);
});
