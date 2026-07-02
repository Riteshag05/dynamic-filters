import { getValueByPath, type FieldOption } from '@/filter-system'

/**
 * Derive the distinct option list for a select/multi-select field straight from
 * the data, so the filter options never drift out of sync with the records.
 * Array-valued fields (e.g. `skills`, `tags`) are flattened into their members.
 */
export function distinctOptions(rows: readonly unknown[], key: string): FieldOption[] {
  const values = new Set<string>()

  for (const row of rows) {
    const value = getValueByPath(row, key)
    if (value == null) continue
    if (Array.isArray(value)) value.forEach((item) => values.add(String(item)))
    else values.add(String(value))
  }

  return [...values]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((value) => ({ label: value, value }))
}
