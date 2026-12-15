import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountReviews } from '../src/reviews/routes.js';
import * as store from '../src/reviews/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountReviews(router);
});

test('creates and reads a review', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: "x", rating: 1 } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/reviews/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('rejects a rating outside 1..5', async () => {
  for (const rating of [0, 6, '3', undefined]) {
    const res = await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'x', rating } });
    assert.equal(res.status, 400, String(rating));
  }
});

test('averages the ratings of one product', async () => {
  const post = (productId, rating) => router.handle({ method: 'POST', path: '/api/reviews', body: { productId, rating } });
  await post('p1', 4);
  await post('p1', 5);
  await post('p2', 1);
  const res = await router.handle({ method: 'GET', path: '/api/products/p1/rating' });
  assert.equal(res.status, 200);
  assert.equal(res.body.rating, 4.5);
});

test('answers a null rating for a product with no reviews', async () => {
  const res = await router.handle({ method: 'GET', path: '/api/products/none/rating' });
  assert.equal(res.status, 200);
  assert.equal(res.body.rating, null);
});

test('answers 404 for an unknown review', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/reviews/nope' });
  assert.equal(got.status, 404);
});

test('deletes a review and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'x', rating: 1 } });
  const removed = await router.handle({ method: 'DELETE', path: '/api/reviews/' + made.body.id });
  assert.equal(removed.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/reviews/' + made.body.id });
  assert.equal(again.status, 404);
});

test('paginates the review list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'x', rating: i + 1 } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/reviews', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map(r => r.rating), [2, 3]);
});
