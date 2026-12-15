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

test('marks a notification read', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text: 'hi' } });
  const read = await router.handle({ method: 'POST', path: '/api/notifications/' + made.body.id + '/read' });
  assert.equal(read.status, 200);
  assert.equal(read.body.read, true);
});

test('answers 404 when marking an unknown notification read', async () => {
  const read = await router.handle({ method: 'POST', path: '/api/notifications/nope/read' });
  assert.equal(read.status, 404);
});

test('lists a user notifications, optionally only unread ones', async () => {
  const first = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text: 'a' } });
  await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text: 'b' } });
  await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u2', text: 'c' } });
  await router.handle({ method: 'POST', path: '/api/notifications/' + first.body.id + '/read' });

  const all = await router.handle({ method: 'GET', path: '/api/users/u1/notifications' });
  assert.equal(all.status, 200);
  assert.equal(all.body.length, 2);

  const unread = await router.handle({ method: 'GET', path: '/api/users/u1/notifications', query: { unread: '1' } });
  assert.equal(unread.body.length, 1);
  assert.equal(unread.body[0].text, 'b');
});

test('deletes a notification and answers 404 once it is gone', async () => {
  const made = await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: "x", text: "x" } });
  const gone = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(gone.status, 204);
  const again = await router.handle({ method: 'DELETE', path: '/api/notifications/' + made.body.id });
  assert.equal(again.status, 404);
});

test('pages GET /api/notifications with limit and offset', async () => {
  for (const text of ['a', 'b', 'c']) {
    await router.handle({ method: 'POST', path: '/api/notifications', body: { userId: 'u1', text } });
  }
  const page = await router.handle({ method: 'GET', path: '/api/notifications', query: { limit: '2', offset: '1' } });
  assert.equal(page.status, 200);
  assert.equal(page.body.total, 3);
  assert.deepEqual(page.body.items.map((row) => row.text), ['b', 'c']);
});
