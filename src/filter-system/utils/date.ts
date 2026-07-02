import { isValid, parseISO, startOfDay } from 'date-fns'

/**
 * Date helpers shared by the date field type and the date input component.
 * All filter dates are handled at day granularity and stored as `yyyy-MM-dd`.
 */

/**
 * Parse an arbitrary record/condition value into a day-normalised `Date`.
 * Accepts ISO strings, `Date` instances and epoch numbers; returns `null` for
 * anything unparseable so callers can safely skip invalid data.
 */
export function toDay(value: unknown): Date | null {
  if (value == null || value === '') return null

  let date: Date | null = null
  if (value instanceof Date) date = value
  else if (typeof value === 'number') date = new Date(value)
  else if (typeof value === 'string') date = parseISO(value)

  if (!date || !isValid(date)) return null
  return startOfDay(date)
}

/** Convert a `Date` to the `yyyy-MM-dd` storage form (local time, no TZ shift). */
export function toISODate(date: Date | null): string {
  if (!date || !isValid(date)) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
