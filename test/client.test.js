import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { listUsers, createUser, deleteCoupon, fetchWithRetry } from '../src/client/api.js';

const realFetch = globalThis.fetch;
let calls;
/** Replaces fetch with a fake that answers each call from `script`, in order; an Error entry is thrown. */
function fakeFetch(...script) {
  calls = 0;
  globalThis.fetch = async () => {
    const step = script[Math.min(calls, script.length - 1)];
    calls++;
    if (step instanceof Error) throw step;
    return { status: step.status, json: async () => step.body };
  };
}

beforeEach(() => {
  calls = 0;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('a GET that fails on the network is retried until it succeeds', async () => {
  fakeFetch(new Error('reset'), new Error('reset'), { status: 200, body: [{ id: '1' }] });
  assert.deepEqual(await listUsers(), [{ id: '1' }]);
  assert.equal(calls, 3);
});

test('a GET answered 5xx is retried, then the last answer is returned', async () => {
  fakeFetch({ status: 503, body: { error: 'down' } });
  const res = await fetchWithRetry('/api/users');
  assert.equal(res.status, 503);
  assert.equal(calls, 4);
});

test('a GET answered 200 is sent once', async () => {
  fakeFetch({ status: 200, body: [] });
  await listUsers();
  assert.equal(calls, 1);
});

test('a POST is sent once even when it is answered 5xx', async () => {
  fakeFetch({ status: 500, body: { error: 'boom' } });
  await createUser({ name: 'x' });
  assert.equal(calls, 1);
});

test('a DELETE that fails on the network is not retried', async () => {
  fakeFetch(new Error('reset'));
  await assert.rejects(deleteCoupon('1'), /reset/);
  assert.equal(calls, 1);
});
