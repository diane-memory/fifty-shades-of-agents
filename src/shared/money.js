/**
 * A price for display: 1250 cents -> "$12.50".
 * @param {number} cents
 * @returns {string}
 */
export function formatPrice(cents) {
  return '$' + (cents / 100).toFixed(2);
}

/**
 * Dollars to integer cents, rounded to the nearest cent: 12.5 -> 1250.
 * @param {number} dollars
 * @returns {number}
 */
export function toCents(dollars) {
  return Math.round(dollars * 100);
}

/**
 * The sum of the given amounts.
 * @param {number[]} amounts
 * @returns {number}
 */
export function sum(amounts) {
  return amounts.reduce((a, b) => a + b, 0);
}
