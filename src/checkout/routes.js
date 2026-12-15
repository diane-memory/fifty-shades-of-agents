import * as carts from '../carts/store.js';
import * as products from '../products/store.js';
import * as inventory from '../inventory/store.js';
import * as coupons from '../coupons/store.js';
import * as orders from '../orders/store.js';
import * as invoices from '../invoices/store.js';
import { send } from '../shared/http.js';

/** Mounts POST /api/checkout on the router. */
export function mountCheckout(router) {
  router.post('/api/checkout', (req, res) => {
    const { cartId, couponCode } = req.body || {};
    const cart = carts.get(String(cartId));
    if (!cart) return send(res, 404, { error: 'cart not found' });
    if (!cart.items?.length) return send(res, 409, { error: 'cart is empty' });

    // Prices come from the products store, never from the cart.
    let subtotal = 0;
    for (const item of cart.items) {
      const product = products.get(String(item.productId));
      if (!product) return send(res, 400, { error: 'unknown product ' + item.productId });
      subtotal += product.price * (item.qty ?? 1);
    }

    let total = subtotal;
    if (couponCode !== undefined) {
      const coupon = coupons.findByCode(couponCode);
      if (!coupon) return send(res, 404, { error: 'coupon not found' });
      total = subtotal * (1 - coupon.percent / 100);
    }
    total = Math.round(total);

    // Check every line before reserving any, so a short line leaves no stock taken.
    for (const item of cart.items) {
      const row = inventory.list().find((r) => r.productId === String(item.productId));
      if (!row || row.qty < (item.qty ?? 1)) {
        return send(res, 409, { error: 'insufficient stock for ' + item.productId });
      }
    }
    for (const item of cart.items) {
      inventory.reserve(String(item.productId), item.qty ?? 1);
    }

    const order = orders.create({ userId: cart.userId, items: cart.items, total, status: 'pending' });
    const invoice = invoices.create({ orderId: order.id, amount: total, paid: false });
    send(res, 201, { order, invoice });
  });
}
