import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReturns } from '../src/returns/routes.js';
import * as store from '../src/returns/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountReturns(router);
});

test('pages the returnRequest list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: 'o' + i, reason: 'r' } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '2', offset: '3' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 25);
  assert.deepEqual(page.body.items.map((r) => r.orderId), ['o3', 'o4']);
  const def = await router.handle({ method: 'GET', path: '/api/returns' });
  assert.equal(def.body.items.length, 20);
  const big = await router.handle({ method: 'GET', path: '/api/returns', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('creates and reads a returnRequest', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/returns', body: { orderId: "x", reason: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/returns/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown returnRequest', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/returns/nope' });
  assert.equal(got.status, 404);
});
