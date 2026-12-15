import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountDiscounts } from '../src/discounts/routes.js';
import * as store from '../src/discounts/store.js';
import * as products from '../src/products/store.js';

let router;
beforeEach(() => {
  store.reset();
  products.reset();
  router = createRouter();
  mountDiscounts(router);
});

test('POST /api/discounts answers 400 with the field when productId is missing', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/discounts', body: { percent: 10 } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'productId');
  assert.ok(res.body.error);
});

test('POST /api/discounts answers 400 with the field when percent has the wrong type', async () => {
  const res = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'p1', percent: '10' } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'percent');
});

test('PATCH /api/discounts/:id updates only the given fields', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'p1', percent: 10 } });
  const res = await router.handle({ method: 'PATCH', path: '/api/discounts/' + made.body.id, body: { percent: 25, id: 'hacked' } });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { id: made.body.id, productId: 'p1', percent: 25 });
});

test('PATCH /api/discounts/:id answers 400 with the field for a wrong type', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'p1', percent: 10 } });
  const res = await router.handle({ method: 'PATCH', path: '/api/discounts/' + made.body.id, body: { percent: '5' } });
  assert.equal(res.status, 400);
  assert.equal(res.body.field, 'percent');
  assert.equal(store.get(made.body.id).percent, 10);
});

test('PATCH /api/discounts/:id answers 404 for an unknown discount', async () => {
  const res = await router.handle({ method: 'PATCH', path: '/api/discounts/nope', body: { percent: 5 } });
  assert.equal(res.status, 404);
});

test('product price is the base price when no discount applies', async () => {
  const p = products.create({ name: 'mug', price: 1250 });
  const got = await router.handle({ method: 'GET', path: `/api/products/${p.id}/price` });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, { cents: 1250, price: '$12.50' });
});

test('product price uses the best discount percent', async () => {
  const p = products.create({ name: 'mug', price: 1000 });
  store.create({ productId: p.id, percent: 10 });
  store.create({ productId: p.id, percent: 25 });
  store.create({ productId: 'other', percent: 90 });
  const got = await router.handle({ method: 'GET', path: `/api/products/${p.id}/price` });
  assert.deepEqual(got.body, { cents: 750, price: '$7.50' });
});

test('answers 404 for an unknown product price', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/products/nope/price' });
  assert.equal(got.status, 404);
});

test('creates and reads a discount', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: "x", percent: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/discounts/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('deletes a discount and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: "x", percent: 1 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/discounts/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/discounts/' + made.body.id });
  assert.equal(again.status, 404);
});

test('answers 404 for an unknown discount', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/discounts/nope' });
  assert.equal(got.status, 404);
});

test('pages the discount list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'x', percent: 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/discounts', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('defaults the discount page size to 20 and caps it at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/discounts', body: { productId: 'x', percent: 1 } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/discounts' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const capped = await router.handle({ method: 'GET', path: '/api/discounts', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 25);
});
