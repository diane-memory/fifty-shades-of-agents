import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCoupons } from '../src/coupons/routes.js';
import * as store from '../src/coupons/store.js';
import * as carts from '../src/carts/store.js';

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

test('paginates the coupon list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'c' + i, percent: 1 } });
  }
  const first = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '2' } });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 5);
  assert.equal(first.body.items.length, 2);
  const second = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '2', offset: '4' } });
  assert.equal(second.body.items.length, 1);
  assert.equal(second.body.total, 5);
});

test('defaults the coupon page to 20 items', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'd' + i, percent: 1 } });
  }
  const res = await router.handle({ method: 'GET', path: '/api/coupons' });
  assert.equal(res.body.items.length, 20);
  assert.equal(res.body.total, 25);
});

test('answers 404 for an unknown coupon', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/coupons/nope' });
  assert.equal(got.status, 404);
});

test('deletes a coupon, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'x', percent: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/coupons/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/coupons/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/coupons/' + made.body.id });
  assert.equal(got.status, 404);
});

test('applies a coupon to a cart total', async () => {
  const cart = carts.create({ userId: 'u', items: [{ price: 10, qty: 2 }, { price: 5 }] });
  await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE10', percent: 10 } });
  const res = await router.handle({ method: 'POST', path: '/api/carts/' + cart.id + '/apply-coupon', body: { code: 'SAVE10' } });
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 22.5);
});

test('answers 404 for an unknown coupon code on a cart', async () => {
  const cart = carts.create({ userId: 'u', items: [] });
  const res = await router.handle({ method: 'POST', path: '/api/carts/' + cart.id + '/apply-coupon', body: { code: 'NOPE' } });
  assert.equal(res.status, 404);
});

test('answers 404 when applying a coupon to an unknown cart', async () => {
  await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE10', percent: 10 } });
  const res = await router.handle({ method: 'POST', path: '/api/carts/nope/apply-coupon', body: { code: 'SAVE10' } });
  assert.equal(res.status, 404);
});
