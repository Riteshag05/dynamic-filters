import { useCallback, useMemo, useState } from 'react'
import { getValueByPath } from '@/filter-system'
import type { Column, SortableValue, SortState } from './types'

/**
 * Type-aware comparator in ascending order. Nullish values sort last; numbers,
 * booleans and dates compare naturally; everything else uses a locale-aware,
 * numeric-friendly string comparison (so "item 2" precedes "item 10").
 */
function compareValues(a: SortableValue, b: SortableValue): number {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? 1 : -1
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

export interface SortableData<T> {
  sortedRows: T[]
  sort: SortState | null
  /** Cycle a column's sort: asc → desc → unsorted. */
  toggleSort: (key: string) => void
}

/**
 * Client-side sorting for a set of rows. The comparator is stable and the
 * result is memoised, so re-sorts only run when the rows or sort state change.
 */
export function useSortableData<T>(rows: readonly T[], columns: Column<T>[]): SortableData<T> {
  const [sort, setSort] = useState<SortState | null>(null)

  const columnsByKey = useMemo(() => new Map(columns.map((column) => [column.key, column])), [
    columns,
  ])

  const sortedRows = useMemo(() => {
    if (!sort) return [...rows]
    const column = columnsByKey.get(sort.key)
    if (!column) return [...rows]

    const accessor =
      column.sortAccessor ?? ((row: T) => getValueByPath(row, column.key) as SortableValue)
    const direction = sort.direction === 'asc' ? 1 : -1

    return [...rows].sort((a, b) => compareValues(accessor(a), accessor(b)) * direction)
  }, [rows, sort, columnsByKey])

  const toggleSort = useCallback((key: string) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' }
      if (prev.direction === 'asc') return { key, direction: 'desc' }
      return null // third click clears sorting
    })
  }, [])

  return { sortedRows, sort, toggleSort }
}
