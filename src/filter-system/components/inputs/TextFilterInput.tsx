import TextField from '@mui/material/TextField'
import type { FilterInputProps } from './types'

/** Plain text entry for text fields. */
export function TextFilterInput({ field, value, onChange, error }: FilterInputProps) {
  return (
    <TextField
      size="small"
      fullWidth
      value={(value as string) ?? ''}
      onChange={(event) => onChange(event.target.value)}
      placeholder={`Enter ${field.label.toLowerCase()}…`}
      error={Boolean(error)}
      helperText={error ?? ' '}
      slotProps={{ htmlInput: { 'aria-label': `${field.label} value` } }}
    />
  )
}
