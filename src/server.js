import { createRouter } from './shared/http.js';
import { mountUsers } from './users/routes.js';
import { mountProducts } from './products/routes.js';
import { mountOrders } from './orders/routes.js';
import { mountCarts } from './carts/routes.js';
import { mountReviews } from './reviews/routes.js';
import { mountInvoices } from './invoices/routes.js';
import { mountShipments } from './shipments/routes.js';
import { mountCoupons } from './coupons/routes.js';
import { mountInventory } from './inventory/routes.js';
import { mountPayments } from './payments/routes.js';
import { mountCategories } from './categories/routes.js';
import { mountAddresses } from './addresses/routes.js';
import { mountWishlists } from './wishlists/routes.js';
import { mountReturns } from './returns/routes.js';
import { mountSuppliers } from './suppliers/routes.js';
import { mountWarehouses } from './warehouses/routes.js';
import { mountNotifications } from './notifications/routes.js';
import { mountRefunds } from './refunds/routes.js';
import { mountDiscounts } from './discounts/routes.js';
import { mountSessions } from './sessions/routes.js';
import { mountCheckout } from './checkout/routes.js';
import * as returns from './returns/store.js';
import * as orders from './orders/store.js';
import * as invoices from './invoices/store.js';
import * as payments from './payments/store.js';
import * as refunds from './refunds/store.js';
import * as inventory from './inventory/store.js';
import { send } from './shared/http.js';

/** Approves a return: refunds the order's payments in full and restocks the items. */
function approveReturn(router) {
  router.post('/api/returns/:id/approve', (req, res) => {
    const ret = returns.get(req.params.id);
    if (!ret) return send(res, 404, { error: 'returnRequest not found' });
    if (ret.status === 'approved') return send(res, 409, { error: 'return already approved' });
    const order = orders.get(ret.orderId);
    if (!order) return send(res, 404, { error: 'order not found' });

    for (const invoice of invoices.list().filter((i) => i.orderId === order.id)) {
      for (const payment of payments.list().filter((p) => p.invoiceId === invoice.id)) {
        const left = payment.amount - refunds.refundedFor(payment.id);
        if (left > 0) refunds.create({ paymentId: payment.id, amount: left });
      }
    }
    for (const item of order.items) inventory.restock(item.productId, item.qty);
    ret.status = 'approved';
    send(res, 200, ret);
  });
}

/** The whole API on one router. */
export function app() {
  const router = createRouter();
  approveReturn(router);
  mountUsers(router);
  mountProducts(router);
  mountOrders(router);
  mountCarts(router);
  mountReviews(router);
  mountInvoices(router);
  mountShipments(router);
  mountCoupons(router);
  mountInventory(router);
  mountPayments(router);
  mountCategories(router);
  mountAddresses(router);
  mountWishlists(router);
  mountReturns(router);
  mountSuppliers(router);
  mountWarehouses(router);
  mountNotifications(router);
  mountRefunds(router);
  mountDiscounts(router);
  mountSessions(router);
  mountCheckout(router);
  return router;
}
