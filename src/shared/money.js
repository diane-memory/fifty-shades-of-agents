/**
 * A price for display: 12.5 -> "$12.50".
 * @param {number} dollars
 * @returns {string}
 */
export function formatPrice(dollars) {
  return '$' + dollars.toFixed(2);
}

/**
 * The sum of the given amounts.
 * @param {number[]} amounts
 * @returns {number}
 */
export function sum(amounts) {
  return amounts.reduce((a, b) => a + b, 0);
}
