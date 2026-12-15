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

test('answers 404 for an unknown coupon', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/coupons/nope' });
  assert.equal(got.status, 404);
});

test('deletes a coupon, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'y', percent: 2 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/coupons/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'GET', path: '/api/coupons/' + made.body.id });
  assert.equal(again.status, 404);
  const twice = await router.handle({ method: 'DELETE', path: '/api/coupons/' + made.body.id });
  assert.equal(twice.status, 404);
});

test('applies a coupon to a cart total', async () => {
  carts.reset();
  const cart = carts.create({ userId: 'u1', items: [{ price: 1000, qty: 2 }, { price: 500 }] });
  await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE10', percent: 10 } });
  const res = await router.handle({ method: 'POST', path: '/api/carts/' + cart.id + '/apply-coupon', body: { code: 'SAVE10' } });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { cartId: cart.id, total: 2500, discount: 250, totalAfter: 2250 });
});

test('answers 404 for an unknown coupon code', async () => {
  const cart = carts.create({ userId: 'u1', items: [] });
  const res = await router.handle({ method: 'POST', path: '/api/carts/' + cart.id + '/apply-coupon', body: { code: 'NOPE' } });
  assert.equal(res.status, 404);
});

test('answers 404 for an unknown cart', async () => {
  await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE5', percent: 5 } });
  const res = await router.handle({ method: 'POST', path: '/api/carts/nope/apply-coupon', body: { code: 'SAVE5' } });
  assert.equal(res.status, 404);
});
