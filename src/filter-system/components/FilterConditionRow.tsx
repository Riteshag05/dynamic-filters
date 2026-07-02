import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { Trash2 } from 'lucide-react'
import type { FieldConfig, FilterCondition, FilterValue, OperatorId } from '../types'
import { FieldSelect } from './FieldSelect'
import { OperatorSelect } from './OperatorSelect'
import { FilterValueInput } from './inputs/FilterValueInput'

interface FilterConditionRowProps {
  condition: FilterCondition
  fields: FieldConfig[]
  error: string | null
  onFieldChange: (fieldKey: string) => void
  onOperatorChange: (operator: OperatorId) => void
  onValueChange: (value: FilterValue) => void
  onRemove: () => void
}

/**
 * One editable filter condition: field → operator → value, plus a remove
 * action. The field/operator pickers and the value input all come from the
 * config-driven pieces, so this row never knows about specific columns.
 */
export function FilterConditionRow({
  condition,
  fields,
  error,
  onFieldChange,
  onOperatorChange,
  onValueChange,
  onRemove,
}: FilterConditionRowProps) {
  const field = fields.find((candidate) => candidate.key === condition.field)
  if (!field) return null

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-start',
        flexWrap: 'wrap',
      }}
    >
      <FieldSelect fields={fields} value={condition.field} onChange={onFieldChange} />
      <OperatorSelect field={field} value={condition.operator} onChange={onOperatorChange} />
      <Box sx={{ flex: '1 1 260px', minWidth: 220 }}>
        <FilterValueInput
          field={field}
          operator={condition.operator}
          value={condition.value}
          onChange={onValueChange}
          error={error}
        />
      </Box>
      <Tooltip title="Remove filter">
        <IconButton aria-label="Remove filter" onClick={onRemove} sx={{ mt: 0.5 }} size="small">
          <Trash2 size={18} />
        </IconButton>
      </Tooltip>
    </Box>
  )
}
