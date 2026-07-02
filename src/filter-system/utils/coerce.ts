/**
 * Small, defensive coercion helpers used by the matching logic.
 *
 * Record values come from arbitrary JSON, so every helper tolerates `null`,
 * `undefined` and unexpected types rather than throwing — a filter should never
 * crash the table because one row has a missing or malformed field.
 */

/** Lower-cased string form of any value, or `''` for nullish values. */
export function toComparableString(value: unknown): string {
  if (value == null) return ''
  return String(value).toLowerCase()
}

/** Parse a value to a finite number, or `null` when it cannot be represented. */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

/** Interpret common truthy/falsy JSON encodings as a boolean, or `null`. */
export function toBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1 || value === '1') return true
  if (value === 'false' || value === 0 || value === '0') return false
  return null
}

/** Normalise a record value to an array of comparable strings (for set logic). */
export function toStringSet(value: unknown): string[] {
  const asArray = Array.isArray(value) ? value : [value]
  return asArray.filter((item) => item != null).map((item) => String(item).toLowerCase())
}
