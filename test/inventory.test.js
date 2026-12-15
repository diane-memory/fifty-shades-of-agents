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

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/inventory', body: { qty: 1 } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'productId');

  const wrong = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'x', qty: '1' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'qty');
});

test('pages GET /api/inventory with limit and offset, and reports the total', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p' + i, qty: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((r) => r.productId), ['p2', 'p3']);

  const def = await router.handle({ method: 'GET', path: '/api/inventory' });
  assert.equal(def.body.items.length, 5);
  assert.equal(def.body.total, 5);

  const capped = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 5);
});

test('deletes a stockItem, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: "x", qty: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/inventory/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(again.status, 404);
  const twice = await router.handle({ method: 'DELETE', path: '/api/inventory/' + made.body.id });
  assert.equal(twice.status, 404);
});
