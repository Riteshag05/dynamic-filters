import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import type { FieldConfig, FilterCondition } from '../types'
import { describeCondition } from '../utils/format'

interface ActiveFilterSummaryProps {
  fields: FieldConfig[]
  conditions: FilterCondition[]
  onRemove: (id: string) => void
}

/**
 * At-a-glance chips for the currently applied conditions, each removable. Shown
 * near the results so users can see and prune what is filtering the table.
 */
export function ActiveFilterSummary({ fields, conditions, onRemove }: ActiveFilterSummaryProps) {
  if (conditions.length === 0) return null
  const fieldsByKey = new Map(fields.map((field) => [field.key, field]))

  return (
    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
      {conditions.map((condition) => {
        const field = fieldsByKey.get(condition.field)
        if (!field) return null
        return (
          <Chip
            key={condition.id}
            label={describeCondition(field, condition)}
            onDelete={() => onRemove(condition.id)}
            variant="outlined"
            sx={{ maxWidth: 320 }}
          />
        )
      })}
    </Stack>
  )
}
