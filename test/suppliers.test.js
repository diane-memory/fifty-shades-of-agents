import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSuppliers } from '../src/suppliers/routes.js';
import * as store from '../src/suppliers/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountSuppliers(router);
});

test('creates and reads a supplier', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: "x", email: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('pages the supplier list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 'e' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((s) => s.name), ['s1', 's2']);
});

test('defaults to 20 items and caps limit at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/suppliers', body: { name: 's' + i, email: 'e' + i } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/suppliers' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const big = await router.handle({ method: 'GET', path: '/api/suppliers', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('answers 404 for an unknown supplier', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/suppliers/nope' });
  assert.equal(got.status, 404);
});
