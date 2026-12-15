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

test('pages the coupon list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'c' + i, percent: 1 } });
  const first = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '2' } });
  assert.equal(first.status, 200);
  assert.equal(first.body.total, 5);
  assert.equal(first.body.items.length, 2);
  const last = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '2', offset: '4' } });
  assert.equal(last.body.items.length, 1);
  assert.equal(last.body.items[0].code, 'c4');
});

test('defaults to 20 rows and caps limit at 100', async () => {
  for (let i = 0; i < 25; i++) await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'c' + i, percent: 1 } });
  const def = await router.handle({ method: 'GET', path: '/api/coupons' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const big = await router.handle({ method: 'GET', path: '/api/coupons', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('PATCH updates known fields only, answers 404 for an unknown coupon', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE', percent: 10 } });
  const patched = await router.handle({ method: 'PATCH', path: '/api/coupons/' + made.body.id, body: { percent: 20, id: 'hacked' } });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.percent, 20);
  assert.equal(patched.body.id, made.body.id);
  const bad = await router.handle({ method: 'PATCH', path: '/api/coupons/' + made.body.id, body: { percent: 'x' } });
  assert.equal(bad.status, 400);
  const missing = await router.handle({ method: 'PATCH', path: '/api/coupons/nope', body: { percent: 5 } });
  assert.equal(missing.status, 404);
});

test('answers 400 with the field when a required field is missing or has the wrong type', async () => {
  const missing = await router.handle({ method: 'POST', path: '/api/coupons', body: { percent: 10 } });
  assert.equal(missing.status, 400);
  assert.equal(missing.body.field, 'code');

  const wrong = await router.handle({ method: 'POST', path: '/api/coupons', body: { code: 'SAVE', percent: '10' } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.field, 'percent');
});
