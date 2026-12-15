import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getUser, createUser, deleteUser } from '../src/client/api.js';

/** Replaces fetch with one that answers each call from `answers`, in order. */
function fakeFetch(t, ...answers) {
  const realFetch = globalThis.fetch;
  const calls = [];
  t.after(() => { globalThis.fetch = realFetch; });
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    const answer = answers.shift();
    if (answer instanceof Error) throw answer;
    return new Response(answer.body ?? '{}', { status: answer.status ?? 200 });
  };
  return calls;
}

const ok = (body) => ({ status: 200, body: JSON.stringify(body) });

test('GET retries a 5xx answer and then returns the success', async (t) => {
  const calls = fakeFetch(t, { status: 503 }, { status: 500 }, ok({ id: 1 }));
  assert.deepEqual(await getUser(1), { id: 1 });
  assert.equal(calls.length, 3);
});

test('GET retries a network error', async (t) => {
  const calls = fakeFetch(t, new TypeError('fetch failed'), ok({ id: 2 }));
  assert.deepEqual(await getUser(2), { id: 2 });
  assert.equal(calls.length, 2);
});

test('GET gives up after 3 retries and returns the last 5xx answer', async (t) => {
  const calls = fakeFetch(t, { status: 503 }, { status: 503 }, { status: 503 }, { status: 502, body: '{"error":"down"}' });
  assert.deepEqual(await getUser(3), { error: 'down' });
  assert.equal(calls.length, 4);
});

test('GET gives up after 3 retries and rethrows the network error', async (t) => {
  const error = new TypeError('fetch failed');
  const calls = fakeFetch(t, error, error, error, error);
  await assert.rejects(getUser(4), error);
  assert.equal(calls.length, 4);
});

test('GET does not retry a 4xx answer', async (t) => {
  const calls = fakeFetch(t, { status: 404, body: '{"error":"missing"}' });
  assert.deepEqual(await getUser(5), { error: 'missing' });
  assert.equal(calls.length, 1);
});

test('POST is never retried', async (t) => {
  const calls = fakeFetch(t, { status: 500 });
  await createUser({ name: 'x' });
  assert.equal(calls.length, 1);
});

test('DELETE is never retried, even on a network error', async (t) => {
  const calls = fakeFetch(t, new TypeError('fetch failed'));
  await assert.rejects(deleteUser(6), TypeError);
  assert.equal(calls.length, 1);
});
