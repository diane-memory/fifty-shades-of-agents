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

test('answers 404 for an unknown review', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/reviews/nope' });
  assert.equal(got.status, 404);
});

test('rejects a rating outside 1..5', async () => {
  for (const rating of [0, 6, 2.5, '3']) {
    const made = await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p1', rating } });
    assert.equal(made.status, 400, 'rating ' + rating);
  }
});

test('product rating is the average of its reviews, null when none', async () => {
  const none = await router.handle({ method: 'GET', path: '/api/products/p1/rating' });
  assert.equal(none.status, 200);
  assert.equal(none.body.rating, null);

  await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p1', rating: 5 } });
  await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p1', rating: 4 } });
  await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p2', rating: 1 } });
  const got = await router.handle({ method: 'GET', path: '/api/products/p1/rating' });
  assert.equal(got.body.productId, 'p1');
  assert.equal(got.body.rating, 4.5);
});

test('pages the review list with limit and offset', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p' + i, rating: 1 } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/reviews' });
  assert.equal(def.status, 200);
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const page = await router.handle({ method: 'GET', path: '/api/reviews', query: { limit: '2', offset: '3' } });
  assert.deepEqual(page.body.items.map((r) => r.productId), ['p3', 'p4']);
  const big = await router.handle({ method: 'GET', path: '/api/reviews', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('deletes a review: 204, then 404 when missing', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/reviews', body: { productId: 'p1', rating: 4 } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/reviews/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/reviews/' + made.body.id });
  assert.equal(again.status, 404);
  const got = await router.handle({ method: 'GET', path: '/api/reviews/' + made.body.id });
  assert.equal(got.status, 404);
});
