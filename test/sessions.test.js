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

test('deletes a session and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: '1' } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/sessions/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/sessions/' + made.body.id });
  assert.equal(again.status, 404);
});

test('generates a 32-hex-character token on create', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'x' } });
  assert.equal(made.status, 201);
  assert.match(made.body.token, /^[0-9a-f]{32}$/);
});

test('finds a session by its token', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'x' } });
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/' + made.body.token });
  assert.equal(got.status, 200);
  assert.equal(got.body.id, made.body.id);
});

test('answers 404 for an unknown token', async () => {
  const got = await router.handle({ method: 'GET', path: '/api/sessions/by-token/' + '0'.repeat(32) });
  assert.equal(got.status, 404);
});

test('paginates the session list with limit and offset', async () => {
  for (let i = 0; i < 5; i++) {
    await router.handle({ method: 'POST', path: '/api/sessions', body: { userId: 'u' + i } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/sessions', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 5);
  assert.deepEqual(page.body.items.map(r => r.userId), ['u1', 'u2']);
});
