import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Filter, Plus, X } from 'lucide-react'
import type { FieldConfig } from '../types'
import type { FilterController } from '../hooks/useFilters'
import { FilterConditionRow } from './FilterConditionRow'

interface FilterPanelProps {
  /** Field definitions that drive the whole panel. */
  fields: FieldConfig[]
  /** Filter state + actions (from `useFilters` or any compatible source). */
  controller: FilterController
  /** Optional toolbar actions rendered on the right (e.g. export buttons). */
  actions?: ReactNode
}

/**
 * The filter builder shell: a toolbar (add / clear / custom actions) over a
 * stack of editable condition rows. It is entirely schema-agnostic — pass any
 * `fields` and a `controller` and it works unchanged.
 */
export function FilterPanel({ fields, controller, actions }: FilterPanelProps) {
  const { conditions, errors, activeCount, add, setField, setOperator, setValue, remove, clear } =
    controller

  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Filter size={18} />
          <Typography variant="h6">Filters</Typography>
          {activeCount > 0 && (
            <Chip label={`${activeCount} active`} color="primary" variant="outlined" />
          )}
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          {actions}
          <Button startIcon={<Plus size={16} />} onClick={() => add()} variant="contained">
            Add filter
          </Button>
          <Button
            startIcon={<X size={16} />}
            onClick={clear}
            color="inherit"
            disabled={conditions.length === 0}
          >
            Clear all
          </Button>
        </Stack>
      </Box>

      <Divider sx={{ my: 2 }} />

      {conditions.length === 0 ? (
        <Typography color="text.secondary" variant="body2" sx={{ py: 1 }}>
          No filters yet. Click <strong>Add filter</strong> to narrow down the table.
        </Typography>
      ) : (
        <Stack spacing={2} divider={<Divider flexItem />}>
          {conditions.map((condition) => (
            <FilterConditionRow
              key={condition.id}
              condition={condition}
              fields={fields}
              error={errors[condition.id] ?? null}
              onFieldChange={(fieldKey) => setField(condition.id, fieldKey)}
              onOperatorChange={(operator) => setOperator(condition.id, operator)}
              onValueChange={(value) => setValue(condition.id, value)}
              onRemove={() => remove(condition.id)}
            />
          ))}
        </Stack>
      )}
    </Paper>
  )
}
