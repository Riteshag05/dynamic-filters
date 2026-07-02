import Box from '@mui/material/Box'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import type { BooleanFieldConfig } from '../../types'
import type { FilterInputProps } from './types'

/** Toggle switch for boolean fields, labelled with the field's true/false text. */
export function BooleanFilterInput({ field, value, onChange }: FilterInputProps) {
  const { trueLabel = 'True', falseLabel = 'False' } = field as BooleanFieldConfig
  const checked = Boolean(value)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 40 }}>
      <FormControlLabel
        control={
          <Switch
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            slotProps={{ input: { 'aria-label': `${field.label} value` } }}
          />
        }
        label={checked ? trueLabel : falseLabel}
      />
    </Box>
  )
}
