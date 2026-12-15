/** The client the web app uses. `base` is the API's origin. */
const base = '';

/** Waits between GET retries: 100, 200, then 400 ms. */
const retryDelays = [100, 200, 400];

/**
 * Calls fetch. GET requests are retried on network errors and 5xx answers;
 * POST, PATCH and DELETE are sent once, since repeating them could repeat their effect.
 */
export async function fetchWithRetry(url, init = {}) {
  const retriable = (init.method ?? 'GET') === 'GET';
  for (let attempt = 0; ; attempt++) {
    const canRetry = retriable && attempt < retryDelays.length;
    let res;
    try {
      res = await fetch(url, init);
    } catch (err) {
      if (!canRetry) throw err;
      await new Promise((done) => setTimeout(done, retryDelays[attempt]));
      continue;
    }
    if (res.status < 500 || !canRetry) return res;
    await new Promise((done) => setTimeout(done, retryDelays[attempt]));
  }
}

/** @returns {Promise<import('../shared/types.js').User[]>} */
export async function listUsers({ limit, offset } = {}) {
  const qs = new URLSearchParams({ ...(limit && { limit }), ...(offset && { offset }) });
  return (await fetchWithRetry(base + '/api/users?' + qs)).json();
}

export async function getUser(id) {
  return (await fetchWithRetry(base + '/api/users/' + id)).json();
}

export async function createUser(data) {
  return (await fetchWithRetry(base + '/api/users', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteUser(id) {
  return (await fetchWithRetry(base + '/api/users/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Product[], total: number}>} */
export async function listProducts({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/products' + (q ? '?' + q : ''))).json();
}

export async function getProduct(id) {
  return (await fetchWithRetry(base + '/api/products/' + id)).json();
}

export async function createProduct(data) {
  return (await fetchWithRetry(base + '/api/products', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteProduct(id) {
  return (await fetchWithRetry(base + '/api/products/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Order[]>} */
export async function listOrders() {
  return (await fetchWithRetry(base + '/api/orders')).json();
}

export async function getOrder(id) {
  return (await fetchWithRetry(base + '/api/orders/' + id)).json();
}

export async function createOrder(data) {
  return (await fetchWithRetry(base + '/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteOrder(id) {
  return (await fetchWithRetry(base + '/api/orders/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Cart[], total: number}>} */
export async function listCarts() {
  return (await fetchWithRetry(base + '/api/carts')).json();
}

export async function getCart(id) {
  return (await fetchWithRetry(base + '/api/carts/' + id)).json();
}

export async function createCart(data) {
  return (await fetchWithRetry(base + '/api/carts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteCart(id) {
  return (await fetchWithRetry(base + '/api/carts/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Review[]>} */
export async function listReviews({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/reviews' + (q ? '?' + q : ''))).json();
}

export async function getReview(id) {
  return (await fetchWithRetry(base + '/api/reviews/' + id)).json();
}

export async function createReview(data) {
  return (await fetchWithRetry(base + '/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteReview(id) {
  return (await fetchWithRetry(base + '/api/reviews/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Invoice[], total: number}>} */
export async function listInvoices({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/invoices' + (q ? '?' + q : ''))).json();
}

export async function getInvoice(id) {
  return (await fetchWithRetry(base + '/api/invoices/' + id)).json();
}

export async function createInvoice(data) {
  return (await fetchWithRetry(base + '/api/invoices', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<{items: import('../shared/types.js').Shipment[], total: number}>} */
export async function listShipments(limit = 20, offset = 0) {
  return (await fetchWithRetry(base + '/api/shipments?limit=' + limit + '&offset=' + offset)).json();
}

export async function getShipment(id) {
  return (await fetchWithRetry(base + '/api/shipments/' + id)).json();
}

export async function createShipment(data) {
  return (await fetchWithRetry(base + '/api/shipments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 on success, 404 when missing. */
export async function deleteShipment(id) {
  return (await fetchWithRetry(base + '/api/shipments/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Coupon[], total: number}>} */
export async function listCoupons({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/coupons' + (q ? '?' + q : ''))).json();
}

export async function getCoupon(id) {
  return (await fetchWithRetry(base + '/api/coupons/' + id)).json();
}

export async function createCoupon(data) {
  return (await fetchWithRetry(base + '/api/coupons', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteCoupon(id) {
  return (await fetchWithRetry(base + '/api/coupons/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').StockItem[]>} */
export async function listInventory(limit = 20, offset = 0) {
  return (await fetchWithRetry(base + '/api/inventory?limit=' + limit + '&offset=' + offset)).json();
}

export async function getStockItem(id) {
  return (await fetchWithRetry(base + '/api/inventory/' + id)).json();
}

export async function createStockItem(data) {
  return (await fetchWithRetry(base + '/api/inventory', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteStockItem(id) {
  return (await fetchWithRetry(base + '/api/inventory/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Payment[], total: number}>} */
export async function listPayments(limit = 20, offset = 0) {
  return (await fetchWithRetry(base + '/api/payments?limit=' + limit + '&offset=' + offset)).json();
}

export async function getPayment(id) {
  return (await fetchWithRetry(base + '/api/payments/' + id)).json();
}

export async function createPayment(data) {
  return (await fetchWithRetry(base + '/api/payments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** @returns {Promise<{items: import('../shared/types.js').Category[], total: number}>} */
export async function listCategories({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/categories' + (q ? '?' + q : ''))).json();
}

export async function getCategory(id) {
  return (await fetchWithRetry(base + '/api/categories/' + id)).json();
}

export async function createCategory(data) {
  return (await fetchWithRetry(base + '/api/categories', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteCategory(id) {
  return (await fetchWithRetry(base + '/api/categories/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Address[], total: number}>} */
export async function listAddresses({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/addresses' + (q ? '?' + q : ''))).json();
}

export async function getAddress(id) {
  return (await fetchWithRetry(base + '/api/addresses/' + id)).json();
}

export async function createAddress(data) {
  return (await fetchWithRetry(base + '/api/addresses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteAddress(id) {
  await fetchWithRetry(base + '/api/addresses/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').Wishlist[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Wishlist[], total: number}>} */
export async function listWishlists({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/wishlists' + (q ? '?' + q : ''))).json();
}

export async function getWishlist(id) {
  return (await fetchWithRetry(base + '/api/wishlists/' + id)).json();
}

export async function createWishlist(data) {
  return (await fetchWithRetry(base + '/api/wishlists', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteWishlist(id) {
  return (await fetchWithRetry(base + '/api/wishlists/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').ReturnRequest[]>} */
export async function listReturns({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/returns' + (q ? '?' + q : ''))).json();
}

export async function getReturnRequest(id) {
  return (await fetchWithRetry(base + '/api/returns/' + id)).json();
}

export async function createReturnRequest(data) {
  return (await fetchWithRetry(base + '/api/returns', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteReturnRequest(id) {
  return (await fetchWithRetry(base + '/api/returns/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Supplier[]>} */
export async function listSuppliers({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/suppliers' + (q ? '?' + q : ''))).json();
}

export async function getSupplier(id) {
  return (await fetchWithRetry(base + '/api/suppliers/' + id)).json();
}

export async function createSupplier(data) {
  return (await fetchWithRetry(base + '/api/suppliers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteSupplier(id) {
  return (await fetchWithRetry(base + '/api/suppliers/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Warehouse[], total: number}>} */
export async function listWarehouses({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/warehouses' + (q ? '?' + q : ''))).json();
}

export async function getWarehouse(id) {
  return (await fetchWithRetry(base + '/api/warehouses/' + id)).json();
}

export async function createWarehouse(data) {
  return (await fetchWithRetry(base + '/api/warehouses', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteWarehouse(id) {
  return (await fetchWithRetry(base + '/api/warehouses/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<import('../shared/types.js').Notification[]>} */
/** @returns {Promise<{items: import('../shared/types.js').Notification[], total: number}>} */
export async function listNotifications({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/notifications' + (q ? '?' + q : ''))).json();
}

export async function getNotification(id) {
  return (await fetchWithRetry(base + '/api/notifications/' + id)).json();
}

export async function createNotification(data) {
  return (await fetchWithRetry(base + '/api/notifications', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteNotification(id) {
  return (await fetchWithRetry(base + '/api/notifications/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Refund[], total: number}>} */
export async function listRefunds({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/refunds' + (q ? '?' + q : ''))).json();
}

export async function getRefund(id) {
  return (await fetchWithRetry(base + '/api/refunds/' + id)).json();
}

export async function createRefund(data) {
  return (await fetchWithRetry(base + '/api/refunds', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

export async function deleteRefund(id) {
  return fetchWithRetry(base + '/api/refunds/' + id, { method: 'DELETE' });
}

export async function deleteInvoice(id) {
  return fetchWithRetry(base + '/api/invoices/' + id, { method: 'DELETE' });
}

/** @returns {Promise<import('../shared/types.js').Discount[]>} */
export async function listDiscounts() {
  return (await fetchWithRetry(base + '/api/discounts')).json();
}

export async function getDiscount(id) {
  return (await fetchWithRetry(base + '/api/discounts/' + id)).json();
}

export async function createDiscount(data) {
  return (await fetchWithRetry(base + '/api/discounts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteDiscount(id) {
  return (await fetchWithRetry(base + '/api/discounts/' + id, { method: 'DELETE' })).status;
}

/** @returns {Promise<{items: import('../shared/types.js').Session[], total: number}>} */
export async function listSessions({ limit, offset } = {}) {
  const qs = new URLSearchParams();
  if (limit != null) qs.set('limit', limit);
  if (offset != null) qs.set('offset', offset);
  const q = qs.toString();
  return (await fetchWithRetry(base + '/api/sessions' + (q ? '?' + q : ''))).json();
}

export async function getSession(id) {
  return (await fetchWithRetry(base + '/api/sessions/' + id)).json();
}

export async function createSession(data) {
  return (await fetchWithRetry(base + '/api/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })).json();
}

/** Resolves to the HTTP status: 204 when deleted, 404 when missing. */
export async function deleteSession(id) {
  return (await fetchWithRetry(base + '/api/sessions/' + id, { method: 'DELETE' })).status;
}
