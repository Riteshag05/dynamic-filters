import type { ReactNode } from 'react'

/** Values the table knows how to compare when sorting. */
export type SortableValue = string | number | boolean | Date | null | undefined

export type SortDirection = 'asc' | 'desc'

export interface SortState {
  key: string
  direction: SortDirection
}

/**
 * Describes one table column. Display (`render`) and sort (`sortAccessor`) are
 * decoupled so a cell can show a formatted/nested value while sorting on the
 * raw one. `key` supports dot notation and is used as the default accessor.
 */
export interface Column<T> {
  /** Unique column id; also the default value path (dot notation supported). */
  key: string
  header: string
  /** Custom cell renderer. Falls back to a sensible default when omitted. */
  render?: (row: T) => ReactNode
  /** Value used for sorting. Defaults to the value at `key`. */
  sortAccessor?: (row: T) => SortableValue
  align?: 'left' | 'right' | 'center'
  /** Set `false` to disable sorting on this column. Defaults to sortable. */
  sortable?: boolean
  width?: number | string
}
