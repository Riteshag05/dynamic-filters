import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { SelectFieldConfig } from '../../types'
import type { FilterInputProps } from './types'

/** Dropdown of predefined options for single-select fields. */
export function SelectFilterInput({ field, value, onChange, error }: FilterInputProps) {
  const { options } = field as SelectFieldConfig
  return (
    <TextField
      select
      size="small"
      fullWidth
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value)}
      error={Boolean(error)}
      helperText={error ?? ' '}
      slotProps={{ htmlInput: { 'aria-label': `${field.label} value` } }}
    >
      {options.map((option) => (
        <MenuItem key={String(option.value)} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  )
}
