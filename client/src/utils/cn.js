/**
 * Combines class names, filtering out falsy values.
 * e.g. cn('btn', isActive && 'btn-active', null) → "btn btn-active"
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
