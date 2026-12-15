/** Waits before each retry of a GET: 100, 200, then 400 ms. */
const DELAYS = [100, 200, 400];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Like fetch, but a GET is retried on network errors and 5xx answers.
 * Other methods (POST, PATCH, DELETE) are sent once and never retried.
 */
export async function request(url, init = {}, fetchImpl = globalThis.fetch, sleep = wait) {
  const retries = (init.method || 'GET').toUpperCase() === 'GET' ? DELAYS.length : 0;
  for (let attempt = 0; ; attempt++) {
    const last = attempt === retries;
    try {
      const res = await fetchImpl(url, init);
      if (res.status < 500 || last) return res;
    } catch (err) {
      if (last) throw err;
    }
    await sleep(DELAYS[attempt]);
  }
}
