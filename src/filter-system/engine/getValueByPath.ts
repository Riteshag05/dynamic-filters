/**
 * Resolve a value from an object using a dot-notation path, e.g.
 * `getValueByPath(user, 'address.city')`. Returns `undefined` if any segment
 * along the path is missing or not an object, so callers never have to guard
 * against nested `null`s themselves.
 */
export function getValueByPath(source: unknown, path: string): unknown {
  if (source == null) return undefined
  if (!path.includes('.')) {
    return (source as Record<string, unknown>)[path]
  }

  let current: unknown = source
  for (const segment of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[segment]
  }
  return current
}
