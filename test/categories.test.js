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

test('pages the category list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'c' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/categories', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map((c) => c.name), ['c1', 'c2']);
});

test('defaults to 20 items and caps limit at 100', async () => {
  for (let i = 0; i < 25; i++) {
    await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'c' + i } });
  }
  const def = await router.handle({ method: 'GET', path: '/api/categories' });
  assert.equal(def.body.items.length, 20);
  assert.equal(def.body.total, 25);
  const big = await router.handle({ method: 'GET', path: '/api/categories', query: { limit: '500' } });
  assert.equal(big.body.items.length, 25);
});

test('answers 404 for an unknown category', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/categories/nope' });
  assert.equal(got.status, 404);
});

test('GET /path lists the names from the root down to the category', async () => {
  const root = await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'root' } });
  const mid = await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'mid', parentId: root.body.id } });
  const leaf = await router.handle({ method: 'POST', path: '/api/categories', body: { name: 'leaf', parentId: mid.body.id } });
  const got = await router.handle({ method: 'GET', path: '/api/categories/' + leaf.body.id + '/path' });
  assert.equal(got.status, 200);
  assert.deepEqual(got.body, ['root', 'mid', 'leaf']);
});

test('GET /path answers 404 for an unknown category', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/categories/nope/path' });
  assert.equal(got.status, 404);
});

test('wouldCycle rejects a parent that is the category itself or one of its descendants', () => {
  const a = store.create({ name: 'a' });
  const b = store.create({ name: 'b', parentId: a.id });
  const c = store.create({ name: 'c', parentId: b.id });
  assert.equal(store.wouldCycle(a.id, a.id), true);
  assert.equal(store.wouldCycle(a.id, c.id), true);
  assert.equal(store.wouldCycle(c.id, a.id), false);
  assert.equal(store.wouldCycle(a.id, 'nope'), false);
});

test('deletes a category, then answers 404 for it', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/categories', body: { name: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/categories/' + made.body.id });
  assert.equal(again.status, 404);
});
