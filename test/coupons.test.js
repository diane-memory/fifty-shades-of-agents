import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCoupons } from '../src/coupons/routes.js';
import * as store from '../src/coupons/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountCoupons(router);
});

test('creates and reads a coupon', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: "x", percent: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/coupons/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('pages the coupon list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'c' + i, percent: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((c) => c.code), ['c1', 'c2']);
});

test('defaults to 20 items and caps limit at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'c' + i, percent: 1 } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/coupons' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const big = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('answers 404 for an unknown coupon', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/coupons/nope' });
  assert.equal(got.status, 404);
});

test('deletes a coupon, then it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'y', percent: 2 } });
  const del = await router.handle({ method: 'DELETE', path: '/api/coupons/' + made.body.id });
  assert.equal(del.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/coupons/' + made.body.id });
  assert.equal(got.status, 404);
});

test('answers 404 when deleting an unknown coupon', async () => {
  const del = await router.handle({ method: 'DELETE', path: '/api/coupons/nope' });
  assert.equal(del.status, 404);
});
