import { createRouter, send } from './shared/http.js';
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

/** The whole API on one router. */
export function app() {
  const router = createRouter();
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
  router.get('/api/routes', (req, res) => send(res, 200, router.list()));
  return router;
}
