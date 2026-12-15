import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/server.js';

test('lists every route sorted by path, then method', async () => {
  const res = await app().handle({ method: 'GET', path: '/api/routes' });
  assert.equal(res.status, 200);
  const sorted = [...res.body].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : a.method < b.method ? -1 : a.method > b.method ? 1 : 0));
  assert.deepEqual(res.body, sorted);
  assert.ok(res.body.some((r) => r.method === 'GET' && r.path === '/api/routes'));
  assert.ok(res.body.some((r) => r.method === 'POST' && r.path === '/api/users'));
});
