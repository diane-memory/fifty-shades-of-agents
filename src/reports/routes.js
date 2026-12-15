import * as invoices from '../invoices/store.js';
import { send, sendError } from '../shared/http.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Mounts /api/reports on the router. */
export function mountReports(router) {
  router.get('/api/reports/sales', (req, res) => {
    const { from, to } = req.query;
    if ((from && !DATE.test(from)) || (to && !DATE.test(to))) {
      return sendError(res, 400, 'from and to must be YYYY-MM-DD', from && !DATE.test(from) ? 'from' : 'to');
    }
    const totals = new Map();
    for (const invoice of invoices.list()) {
      if (!invoice.paid) continue;
      const day = invoice.createdAt.slice(0, 10);
      if ((from && day < from) || (to && day > to)) continue;
      totals.set(day, (totals.get(day) || 0) + invoice.amount);
    }
    // Days in ascending order; amounts are integer cents.
    const days = [...totals.keys()].sort().map((date) => ({ date, total: totals.get(date) }));
    send(res, 200, days);
  });
}
