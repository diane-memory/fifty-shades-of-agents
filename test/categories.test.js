import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountCategories } from '../src/categories/routes.js';
import * as store from '../src/categories/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountCategories(router);
});

test('creates and reads a category', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/categories', body: { name: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/categories/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the category list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'c' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/categories', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.equal(page.body.items.length, 2);
  assert.equal(page.body.items[0].name, 'c1');
});

test('answers 404 for an unknown category', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/categories/nope' });
  assert.equal(got.status, 404);
});

test('deletes a category, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'x' } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(again.status, 404);
});
