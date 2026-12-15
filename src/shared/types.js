/**
 * Every record also carries two ISO 8601 strings, set by its store:
 * `createdAt` when it is created, and `updatedAt` on create and on every update.
 * @typedef {object} Timestamps
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {object} User
 * @property {string} id
 * @property {string} fullName
 * @property {string} email
 */

/**
 * @typedef {object} Product
 * @property {string} id
 * @property {string} name
 * @property {number} price in cents
 * @property {number} [stock]
 */

/**
 * @typedef {object} Order
 * @property {string} id
 * @property {string} userId
 * @property {Array<object>} items
 * @property {number} total in cents
 * @property {string} [status]
 */

/**
 * @typedef {object} Cart
 * @property {string} id
 * @property {string} userId
 * @property {Array<object>} items
 */

/**
 * @typedef {object} Review
 * @property {string} id
 * @property {string} productId
 * @property {number} rating
 * @property {string} [text]
 */

/**
 * @typedef {object} Invoice
 * @property {string} id
 * @property {string} orderId
 * @property {number} amount in cents
 * @property {boolean} [paid]
 */

/**
 * @typedef {object} Shipment
 * @property {string} id
 * @property {string} orderId
 * @property {string} carrier
 * @property {string} [tracking]
 */

/**
 * @typedef {object} Coupon
 * @property {string} id
 * @property {string} code
 * @property {number} percent
 */

/**
 * @typedef {object} StockItem
 * @property {string} id
 * @property {string} productId
 * @property {number} qty
 */

/**
 * @typedef {object} Payment
 * @property {string} id
 * @property {string} invoiceId
 * @property {number} amount in cents
 */

/**
 * @typedef {object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} [parentId]
 */

/**
 * @typedef {object} Address
 * @property {string} id
 * @property {string} userId
 * @property {string} line1
 * @property {string} city
 * @property {string} country
 */

/**
 * @typedef {object} Wishlist
 * @property {string} id
 * @property {string} userId
 * @property {Array<object>} productIds
 */

/**
 * @typedef {object} ReturnRequest
 * @property {string} id
 * @property {string} orderId
 * @property {string} reason
 * @property {string} [status]
 */

/**
 * @typedef {object} Supplier
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {Array<object>} [productIds]
 */

/**
 * @typedef {object} Warehouse
 * @property {string} id
 * @property {string} name
 * @property {string} city
 * @property {number} capacity
 */

/**
 * @typedef {object} Notification
 * @property {string} id
 * @property {string} userId
 * @property {string} text
 * @property {boolean} [read]
 */

/**
 * @typedef {object} Refund
 * @property {string} id
 * @property {string} paymentId
 * @property {number} amount
 */

/**
 * @typedef {object} Discount
 * @property {string} id
 * @property {string} productId
 * @property {number} percent
 * @property {string} [until]
 */

/**
 * @typedef {object} Session
 * @property {string} id
 * @property {string} userId
 * @property {string} [token]
 */

/** The fields of each resource, used to validate what clients send. */
export const SHAPES = {
  users: { fullName: { type: 'string', required: true }, email: { type: 'string', required: true } },
  products: { name: { type: 'string', required: true }, price: { type: 'number', required: true }, stock: { type: 'number', required: false } },
  orders: { userId: { type: 'string', required: true }, items: { type: 'array', required: true }, total: { type: 'number', required: true }, status: { type: 'string', required: false } },
  carts: { userId: { type: 'string', required: true }, items: { type: 'array', required: true } },
  reviews: { productId: { type: 'string', required: true }, rating: { type: 'number', required: true }, text: { type: 'string', required: false } },
  invoices: { orderId: { type: 'string', required: true }, amount: { type: 'number', required: true }, paid: { type: 'boolean', required: false } },
  shipments: { orderId: { type: 'string', required: true }, carrier: { type: 'string', required: true }, tracking: { type: 'string', required: false } },
  coupons: { code: { type: 'string', required: true }, percent: { type: 'number', required: true } },
  inventory: { productId: { type: 'string', required: true }, qty: { type: 'number', required: true }, warehouseId: { type: 'string', required: false } },
  payments: { invoiceId: { type: 'string', required: true }, amount: { type: 'number', required: true } },
  categories: { name: { type: 'string', required: true }, parentId: { type: 'string', required: false } },
  addresses: { userId: { type: 'string', required: true }, line1: { type: 'string', required: true }, city: { type: 'string', required: true }, country: { type: 'string', required: true } },
  wishlists: { userId: { type: 'string', required: true }, productIds: { type: 'array', required: true } },
  returns: { orderId: { type: 'string', required: true }, reason: { type: 'string', required: true }, status: { type: 'string', required: false } },
  suppliers: { name: { type: 'string', required: true }, email: { type: 'string', required: true }, productIds: { type: 'array', required: false } },
  warehouses: { name: { type: 'string', required: true }, city: { type: 'string', required: true }, capacity: { type: 'number', required: true } },
  notifications: { userId: { type: 'string', required: true }, text: { type: 'string', required: true }, read: { type: 'boolean', required: false } },
  refunds: { paymentId: { type: 'string', required: true }, amount: { type: 'number', required: true } },
  discounts: { productId: { type: 'string', required: true }, percent: { type: 'number', required: true }, until: { type: 'string', required: false } },
  sessions: { userId: { type: 'string', required: true }, token: { type: 'string', required: false } },
};


/**
 * The first required field that is missing, or null.
 * @param {string} resource
 * @param {object} body
 * @returns {string|null}
 */
export function missingField(resource, body) {
  for (const [field, spec] of Object.entries(SHAPES[resource])) {
    if (spec.required && (body == null || body[field] === undefined)) return field;
  }
  return null;
}

/**
 * Returns the first field of a resource whose value is present but has the wrong type, or null.
 * @param {string} resource
 * @param {object} body
 * @returns {string|null}
 */
export function wrongTypeField(resource, body) {
  for (const [field, spec] of Object.entries(SHAPES[resource])) {
    const value = body?.[field];
    if (value === undefined) continue;
    const ok = spec.type === 'array' ? Array.isArray(value) : typeof value === spec.type;
    if (!ok) return field;
  }
  return null;
}
