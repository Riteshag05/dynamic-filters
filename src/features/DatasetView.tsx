import { useMemo } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Download } from 'lucide-react'
import {
  ActiveFilterSummary,
  applyFilters,
  FilterPanel,
  getValueByPath,
  useDebouncedValue,
  useFilters,
  type FieldConfig,
} from '@/filter-system'
import { DataTable, type Column } from '@/components/DataTable'
import { useDataset, type DatasetKey } from '@/api/useDataset'
import { downloadFile, toCSV, toJSON, type ExportColumn } from '@/lib/export'

interface DatasetViewProps<T> {
  datasetKey: DatasetKey
  /** Noun for the records, used in the count label (e.g. "employees"). */
  noun: string
  fields: FieldConfig[]
  columns: Column<T>[]
  getRowId: (row: T) => string | number
  /** localStorage key + export filename base. */
  persistKey: string
}

/**
 * Generic screen that wires a dataset to the filter system and table. It knows
 * nothing about employees vs transactions — everything comes from `fields`,
 * `columns` and `datasetKey`, which is what makes the whole system reusable.
 */
export function DatasetView<T>({
  datasetKey,
  noun,
  fields,
  columns,
  getRowId,
  persistKey,
}: DatasetViewProps<T>) {
  const { rows, loading, error } = useDataset<T>(datasetKey)
  const controller = useFilters({ fields, storageKey: `filters:${persistKey}` })

  // Debounce the *applied* conditions so typing stays snappy while the actual
  // re-filter is deferred until the user pauses. Editing remains instant.
  const debouncedConditions = useDebouncedValue(controller.validConditions, 250)

  const filteredRows = useMemo(
    () => applyFilters(rows, debouncedConditions, fields),
    [rows, debouncedConditions, fields],
  )

  const exportColumns = useMemo<ExportColumn<T>[]>(
    () =>
      columns.map((column) => ({
        key: column.key,
        header: column.header,
        value: (row: T) => getValueByPath(row, column.key),
      })),
    [columns],
  )

  const exportActions = (
    <>
      <Button
        size="small"
        color="inherit"
        startIcon={<Download size={16} />}
        disabled={filteredRows.length === 0}
        onClick={() => downloadFile(`${persistKey}.csv`, toCSV(filteredRows, exportColumns), 'text/csv')}
      >
        CSV
      </Button>
      <Button
        size="small"
        color="inherit"
        startIcon={<Download size={16} />}
        disabled={filteredRows.length === 0}
        onClick={() => downloadFile(`${persistKey}.json`, toJSON(filteredRows), 'application/json')}
      >
        JSON
      </Button>
    </>
  )

  return (
    <Stack spacing={2}>
      <FilterPanel fields={fields} controller={controller} actions={exportActions} />

      <ActiveFilterSummary
        fields={fields}
        conditions={controller.validConditions}
        onRemove={controller.remove}
      />

      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, px: 0.5 }}>
        <Typography variant="subtitle2">
          Showing {filteredRows.length.toLocaleString()} of {rows.length.toLocaleString()} {noun}
        </Typography>
        {controller.activeCount > 0 && (
          <Typography variant="caption" color="text.secondary">
            ({controller.activeCount} filter{controller.activeCount > 1 ? 's' : ''} applied)
          </Typography>
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity="error">Could not load {noun}: {error}</Alert>
      ) : (
        <DataTable
          columns={columns}
          rows={filteredRows}
          getRowId={getRowId}
          emptyMessage={`No ${noun} match the current filters.`}
        />
      )}
    </Stack>
  )
}
