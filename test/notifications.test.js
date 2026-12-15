import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountNotifications } from '../src/notifications/routes.js';
import * as store from '../src/notifications/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountNotifications(router);
});

test('creates and reads a notification', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: "x", text: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/notifications/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('paginates the notification list with limit and offset', async () => {
  for (let i = 0; i < 3; i++) {
    await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'x', text: 'x' } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/notifications', query: { limit: '2', offset: '2' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.equal(page.body.items.length, 1);
});

test('answers 404 for an unknown notification', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/notifications/nope' });
  assert.equal(got.status, 404);
});

test('deletes a notification and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: "x", text: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(gone.status, 204);
  const got = await router.handle({ method: 'GET', path: '/api/notifications/' + made.body.id });
  assert.equal(got.status, 404);
  const again = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(again.status, 404);
});
