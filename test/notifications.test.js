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

test('answers 404 for an unknown notification', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/notifications/nope' });
  assert.equal(got.status, 404);
});
