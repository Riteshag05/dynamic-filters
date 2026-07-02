import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from 'lucide-react'
import { getValueByPath } from '@/filter-system'
import type { Column, SortState } from './types'
import { useSortableData } from './useSortableData'

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: readonly T[]
  getRowId: (row: T) => string | number
  emptyMessage?: string
  maxHeight?: number | string
}

/** Fallback renderer for columns without a custom `render`. */
function defaultCell(value: unknown): ReactNode {
  if (value == null || value === '') {
    return <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** Header cell with a lucide sort indicator reflecting the current sort state. */
function SortIcon({ active, direction }: { active: boolean; direction?: SortState['direction'] }) {
  if (!active) return <ArrowUpDown size={14} style={{ opacity: 0.4 }} />
  return direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
}

/**
 * Generic, sortable data table. It renders whatever `columns` describe and
 * handles nested/array/formatted values through each column's `render`, so it
 * has no knowledge of the specific dataset it displays.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  emptyMessage = 'No records match the current filters.',
  maxHeight = 560,
}: DataTableProps<T>) {
  const { sortedRows, sort, toggleSort } = useSortableData(rows, columns)

  return (
    <TableContainer component={Paper} sx={{ maxHeight }}>
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            {columns.map((column) => {
              const sortable = column.sortable !== false
              const isActive = sort?.key === column.key
              return (
                <TableCell
                  key={column.key}
                  align={column.align}
                  sortDirection={isActive ? sort?.direction : false}
                  sx={{ width: column.width, bgcolor: 'background.paper' }}
                >
                  {sortable ? (
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleSort(column.key)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          toggleSort(column.key)
                        }
                      }}
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        cursor: 'pointer',
                        userSelect: 'none',
                        justifyContent: column.align === 'right' ? 'flex-end' : 'flex-start',
                        color: isActive ? 'text.primary' : 'inherit',
                        '&:hover': { color: 'text.primary' },
                      }}
                      aria-label={`Sort by ${column.header}`}
                    >
                      {column.header}
                      <SortIcon active={isActive} direction={sort?.direction} />
                    </Box>
                  ) : (
                    column.header
                  )}
                </TableCell>
              )
            })}
          </TableRow>
        </TableHead>

        <TableBody>
          {sortedRows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} sx={{ border: 0 }}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                    py: 8,
                    color: 'text.secondary',
                  }}
                >
                  <SearchX size={32} strokeWidth={1.5} />
                  <Typography variant="body2">{emptyMessage}</Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            sortedRows.map((row) => (
              <TableRow key={getRowId(row)} hover>
                {columns.map((column) => (
                  <TableCell key={column.key} align={column.align} sx={{ width: column.width }}>
                    {column.render ? column.render(row) : defaultCell(getValueByPath(row, column.key))}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
