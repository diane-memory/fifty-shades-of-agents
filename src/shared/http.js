/** A tiny router: routes are matched in order, `:name` segments become params. */
export function createRouter() {
  const routes = [];
  const add = (method) => (path, handler) => routes.push({ method, parts: path.split('/'), handler });
  return {
    get: add('GET'),
    post: add('POST'),
    patch: add('PATCH'),
    delete: add('DELETE'),
    /** Every registered route as { method, path }, sorted by path, then method. */
    list() {
      return routes
        .map((r) => ({ method: r.method, path: r.parts.join('/') }))
        .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : a.method < b.method ? -1 : a.method > b.method ? 1 : 0));
    },
    /**
     * Answers a request without a network: { method, path, query, body } -> { status, body }.
     */
    async handle(req) {
      const started = performance.now();
      const res = await dispatch(req);
      if (process.env.NODE_ENV !== 'test') {
        console.log(`${req.method} ${req.path} ${res.status} ${Math.round(performance.now() - started)}ms`);
      }
      return res;
    },
  };

  async function dispatch(req) {
    const parts = req.path.split('/');
    for (const r of routes) {
      if (r.method !== req.method || r.parts.length !== parts.length) continue;
      const params = {};
      if (r.parts.every((p, i) => (p.startsWith(':') ? ((params[p.slice(1)] = parts[i]), true) : p === parts[i]))) {
        const res = { status: 200, body: null };
        await r.handler({ ...req, params, query: req.query || {} }, res);
        return res;
      }
    }
    return { status: 404, body: { error: 'not found' } };
  }
}

/** Answers JSON. */
export function send(res, status, body) {
  res.status = status;
  res.body = body;
}

/** Answers an error as JSON: { error, field? }. */
export function sendError(res, status, message, field) {
  send(res, status, field ? { error: message, field } : { error: message });
}
