import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRouter } from '../src/shared/http.js';
import { mountSessions } from '../src/sessions/routes.js';
import * as store from '../src/sessions/store.js';

let router;
beforeEach(() => {
  store.reset();
  router = createRouter();
  mountSessions(router);
});

test('creates and reads a session', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: "x" } });
  assert.equal(made.status, 201);
  const got = await router.handle({ method: 'GET', path: '/api/sessions/' + made.body.id });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown session', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/sessions/nope' });
  assert.equal(got.status, 404);
});
