/**
 * Joins class names, skipping anything falsy.
 * cn('a', isActive && 'b', undefined) -> 'a b'
 */
export function cn(...parts) {
  return parts.flat().filter(Boolean).join(' ')
}
