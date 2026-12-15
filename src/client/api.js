/** The client the web app uses. `base` is the API's origin. */
const base = '';

/** Wait before each retry of a GET: at most 3 retries. */
const RETRY_DELAYS_MS = [100, 200, 400];

/**
 * Shadows the global fetch for this module. GETs retry on network errors and 5xx
 * answers; other methods are sent once, since repeating a write could repeat its effect.
 */
async function fetch(url, init = {}) {
  if (init.method !== undefined && init.method !== 'GET') return globalThis.fetch(url, init);
  for (let attempt = 0; ; attempt++) {
    const lastAttempt = attempt === RETRY_DELAYS_MS.length;
    try {
      const res = await globalThis.fetch(url, init);
      if (res.status < 500 || lastAttempt) return res;
    } catch (err) {
      if (lastAttempt) throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
  }
}

/** @returns {Promise<import('../shared/types.js').User[]>} */
/** @returns {Promise<{items: import('../shared/types.js').User[], total: number}>} */
export async function listUsers({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/users?' + qs)).json();
}

export async function getUser(id) {
  return (await fetch(base + '/api/users/' + id)).json();
}

export async function createUser(data) {
  return (await fetch(base + '/api/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteUser(id) {
  return (await fetch(base + '/api/users/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Product[], total: number}>} */
export async function listProducts({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/products?' + qs)).json();
}

export async function getProduct(id) {
  return (await fetch(base + '/api/products/' + id)).json();
}

export async function createProduct(data) {
  return (await fetch(base + '/api/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<{items: import('../shared/types.js').Order[], total: number}>} */
export async function listOrders({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/orders' + (q ? '?' + q : ''))).json();
}

export async function getOrder(id) {
  return (await fetch(base + '/api/orders/' + id)).json();
}

export async function deleteOrder(id) {
  return (await fetch(base + '/api/orders/' + id, { method: 'DELETE' })).status;
}

export async function createOrder(data) {
  return (await fetch(base + '/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Cart[]>} */
export async function listCarts({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/carts?' + qs)).json();
}

export async function getCart(id) {
  return (await fetch(base + '/api/carts/' + id)).json();
}

export async function createCart(data) {
  return (await fetch(base + '/api/carts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteCart(id) {
  return fetch(base + '/api/carts/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').Review[]>} */
export async function listReviews() {
  return (await fetch(base + '/api/reviews')).json();
}

export async function getReview(id) {
  return (await fetch(base + '/api/reviews/' + id)).json();
}

export async function createReview(data) {
  return (await fetch(base + '/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteReview(id) {
  return (await fetch(base + '/api/reviews/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Invoice[]>} */
export async function listInvoices({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/invoices' + (q ? '?' + q : ''))).json();
}

export async function getInvoice(id) {
  return (await fetch(base + '/api/invoices/' + id)).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteInvoice(id) {
  return (await fetch(base + '/api/invoices/' + id, { method: 'DELETE' })).status;
}

export async function createInvoice(data) {
  return (await fetch(base + '/api/invoices', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Shipment[]>} */
export async function listShipments({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/shipments' + (q ? '?' + q : ''))).json();
}

export async function getShipment(id) {
  return (await fetch(base + '/api/shipments/' + id)).json();
}

export async function createShipment(data) {
  return (await fetch(base + '/api/shipments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteShipment(id) {
  return (await fetch(base + '/api/shipments/' + id, { method: 'DELETE' })).status;
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteSupplier(id) {
  return (await fetch(base + '/api/suppliers/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Coupon[], total: number}>} */
export async function listCoupons({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/coupons' + (q ? '?' + q : ''))).json();
}

export async function getCoupon(id) {
  return (await fetch(base + '/api/coupons/' + id)).json();
}

export async function createCoupon(data) {
  return (await fetch(base + '/api/coupons', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function updateCoupon(id, data) {
  return (await fetch(base + '/api/coupons/' + id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<Response>} 204 when deleted, 404 when missing */
export async function deleteCoupon(id) {
  return fetch(base + '/api/coupons/' + id, { method: 'DELETE' });
}

/** @returns {Promise<Response>} 204 when deleted, 404 when missing */
export async function deleteDiscount(id) {
  return fetch(base + '/api/discounts/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').StockItem[]>} */
export async function listInventory({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/inventory' + (q ? '?' + q : ''))).json();
}

export async function getStockItem(id) {
  return (await fetch(base + '/api/inventory/' + id)).json();
}

export async function createStockItem(data) {
  return (await fetch(base + '/api/inventory', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteStockItem(id) {
  return (await fetch(base + '/api/inventory/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Payment[]>} */
export async function listPayments({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/payments?' + qs)).json();
}

export async function getPayment(id) {
  return (await fetch(base + '/api/payments/' + id)).json();
}

export async function createPayment(data) {
  return (await fetch(base + '/api/payments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Category[]>} */
export async function listCategories({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/categories' + (q ? '?' + q : ''))).json();
}

export async function getCategory(id) {
  return (await fetch(base + '/api/categories/' + id)).json();
}

export async function createCategory(data) {
  return (await fetch(base + '/api/categories', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<Response>} 204 when deleted, 404 when missing */
export async function deleteCategory(id) {
  return fetch(base + '/api/categories/' + id, { method: 'DELETE' });
}

/** @returns {Promise<{items: import('../shared/types.js').Address[], total: number}>} */
export async function listAddresses({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/addresses' + (q ? '?' + q : ''))).json();
}

export async function getAddress(id) {
  return (await fetch(base + '/api/addresses/' + id)).json();
}

export async function createAddress(data) {
  return (await fetch(base + '/api/addresses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Address>} */
export async function updateAddress(id, data) {
  return (await fetch(base + '/api/addresses/' + id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteAddress(id) {
  return (await fetch(base + '/api/addresses/' + id, { method: 'DELETE' })).status;
}

export async function deleteSession(id) {
  return (await fetch(base + '/api/sessions/' + id, { method: 'DELETE' })).status;
}

export async function deletePayment(id) {
  return (await fetch(base + '/api/payments/' + id, { method: 'DELETE' })).status;
}

export async function deleteWishlist(id) {
  return (await fetch(base + '/api/wishlists/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Wishlist[]>} */
export async function listWishlists({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/wishlists' + (q ? '?' + q : ''))).json();
}

export async function getWishlist(id) {
  return (await fetch(base + '/api/wishlists/' + id)).json();
}

export async function createWishlist(data) {
  return (await fetch(base + '/api/wishlists', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<{items: import('../shared/types.js').ReturnRequest[], total: number}>} */
export async function listReturns({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/returns' + (q ? '?' + q : ''))).json();
}

export async function getReturnRequest(id) {
  return (await fetch(base + '/api/returns/' + id)).json();
}

export async function deleteReturnRequest(id) {
  return (await fetch(base + '/api/returns/' + id, { method: 'DELETE' })).status;
}

export async function createReturnRequest(data) {
  return (await fetch(base + '/api/returns', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Supplier[]>} */
export async function listSuppliers({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/suppliers' + (q ? '?' + q : ''))).json();
}

export async function getSupplier(id) {
  return (await fetch(base + '/api/suppliers/' + id)).json();
}

export async function createSupplier(data) {
  return (await fetch(base + '/api/suppliers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<{items: import('../shared/types.js').Warehouse[], total: number}>} */
export async function listWarehouses({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/warehouses?' + qs)).json();
}

export async function getWarehouse(id) {
  return (await fetch(base + '/api/warehouses/' + id)).json();
}

export async function createWarehouse(data) {
  return (await fetch(base + '/api/warehouses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteWarehouse(id) {
  return (await fetch(base + '/api/warehouses/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Notification[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Notification[], total: number}>} */
export async function listNotifications({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetch(base + '/api/notifications' + (q ? '?' + q : ''))).json();
}

export async function getNotification(id) {
  return (await fetch(base + '/api/notifications/' + id)).json();
}

export async function createNotification(data) {
  return (await fetch(base + '/api/notifications', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteNotification(id) {
  return (await fetch(base + '/api/notifications/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Refund[]>} */
export async function listRefunds({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', String(limit));
  if (offset !== undefined) qs.set('offset', String(offset));
  const suffix = qs.toString() ? '?' + qs.toString() : '';
  return (await fetch(base + '/api/refunds' + suffix)).json();
}

export async function getRefund(id) {
  return (await fetch(base + '/api/refunds/' + id)).json();
}

export async function createRefund(data) {
  return (await fetch(base + '/api/refunds', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<Response>} 204 on success, 404 when missing. */
export async function deleteRefund(id) {
  return fetch(base + '/api/refunds/' + id, { method: 'DELETE' });
}

/** @returns {Promise<{items: import('../shared/types.js').Discount[], total: number}>} */
export async function listDiscounts({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/discounts?' + qs)).json();
}

export async function getDiscount(id) {
  return (await fetch(base + '/api/discounts/' + id)).json();
}

export async function createDiscount(data) {
  return (await fetch(base + '/api/discounts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<import('../shared/types.js').Session[]>} */
export async function listSessions({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit !== undefined) qs.set('limit', limit);
  if (offset !== undefined) qs.set('offset', offset);
  return (await fetch(base + '/api/sessions?' + qs)).json();
}

export async function getSession(id) {
  return (await fetch(base + '/api/sessions/' + id)).json();
}

export async function createSession(data) {
  return (await fetch(base + '/api/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}
