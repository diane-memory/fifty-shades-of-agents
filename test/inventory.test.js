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

test('deletes a stockItem and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: "x", qty: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/inventory/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/inventory/' + made.body.id });
  assert.equal(again.status, 404);
});

test('paginates the stockItem list', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'x', qty: i } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/inventory' });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 25);
  assert.equal(first.body.items.length, 20);
  const second = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '10', offset: '20' } });
  assert.equal(second.body.items.length, 5);
  const capped = await router.handle({ method: 'GET', path: '/api/inventory', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});

test('reserves stock by lowering qty and answers 409 when not enough', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p1', qty: 5 } });
  const ok = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 3 } });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.qty, 2);
  const got = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(got.body.qty, 2);
  const short = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 3 } });
  assert.equal(short.status, 409);
  const after = await router.handle({ method: 'GET', path: '/api/inventory/' + made.body.id });
  assert.equal(after.body.qty, 2);
});

test('reserve answers 404 for an unknown product and 400 for a bad body', async () => {
  const unknown = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'none', qty: 1 } });
  assert.equal(unknown.status, 404);
  const noProduct = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { qty: 1 } });
  assert.equal(noProduct.status, 400);
  const badQty = await router.handle({ method: 'POST', path: '/api/inventory/reserve', body: { productId: 'p1', qty: 0 } });
  assert.equal(badQty.status, 400);
});

test('answers 400 with the field when a required inventory field is missing or has the wrong type', async () => {
  const noQty = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p1' } });
  assert.equal(noQty.status, 400);
  assert.equal(noQty.body.field, 'qty');
  const strQty = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p1', qty: '3' } });
  assert.equal(strQty.status, 400);
  assert.equal(strQty.body.field, 'qty');
  const noProduct = await router.handle({ method: 'POST', path: '/api/inventory', body: { qty: 3 } });
  assert.equal(noProduct.body.field, 'productId');
  const ok = await router.handle({ method: 'POST', path: '/api/inventory', body: { productId: 'p1', qty: 3 } });
  assert.equal(ok.status, 201);
});
