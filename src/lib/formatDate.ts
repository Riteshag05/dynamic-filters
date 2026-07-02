import { format, isValid, parseISO } from 'date-fns'

/** Format an ISO date string for display, e.g. `2021-03-15` → `Mar 15, 2021`. */
export function formatDate(value: string | null | undefined, pattern = 'MMM d, yyyy'): string {
  if (!value) return '—'
  const date = parseISO(value)
  return isValid(date) ? format(date, pattern) : value
}
