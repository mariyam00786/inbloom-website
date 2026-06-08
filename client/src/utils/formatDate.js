/**
 * Formats a date string or Date object in Indian date format.
 * e.g. formatDate("2025-06-14") → "14 Jun 2025"
 */
export function formatDate(dateString) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}
