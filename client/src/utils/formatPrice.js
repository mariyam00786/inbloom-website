/**
 * Formats a numeric amount as Indian Rupee currency string.
 * e.g. formatPrice(1499) → "₹1,499"
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
