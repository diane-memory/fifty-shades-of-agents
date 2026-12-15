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

test('deletes a category, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'y' } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'GET', path: '/api/categories/' + made.body.id });
  assert.equal(again.status, 404);
  const twice = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(twice.status, 404);
});

test('creates and reads a category', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/categories', body: { name: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/categories/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown category', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/categories/nope' });
  assert.equal(got.status, 404);
});

test('answers the path from the root down to a category', async () => {
  const root = store.create({ name: 'root' });
  const mid = store.create({ name: 'mid', parentId: root.id });
  const leaf = store.create({ name: 'leaf', parentId: mid.id });
  const got = await router.handle({ method: 'GET', path: '/api/categories/' + leaf.id + '/path' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, ['root', 'mid', 'leaf']);
});

test('answers 404 for the path of an unknown category', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/categories/nope/path' });
  assert.equal(got.status, 404);
});

test('detects a parent that would make a cycle', () => {
  const a = store.create({ name: 'a' });
  const b = store.create({ name: 'b', parentId: a.id });
  const c = store.create({ name: 'c', parentId: b.id });
  assert.equal(store.wouldCycle(a.id, c.id), true);
  assert.equal(store.wouldCycle(a.id, a.id), true);
  assert.equal(store.wouldCycle(c.id, a.id), false);
});

test('pages the category list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) store.create({ name: 'c' + i });
  const page = await router.handle({ method: 'GET', path: '/api/categories', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((c) => c.name), ['c2', 'c3']);
  const capped = await router.handle({ method: 'GET', path: '/api/categories', query: { limit: '500' } });
  assert.equal(capped.body.items.length, 5);
});
