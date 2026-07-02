import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { FieldConfig } from '../types'

interface FieldSelectProps {
  fields: FieldConfig[]
  value: string
  onChange: (fieldKey: string) => void
}

/** Picks which field a condition targets. */
export function FieldSelect({ fields, value, onChange }: FieldSelectProps) {
  return (
    <TextField
      select
      size="small"
      label="Field"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ minWidth: 170 }}
    >
      {fields.map((field) => (
        <MenuItem key={field.key} value={field.key}>
          {field.label}
        </MenuItem>
      ))}
    </TextField>
  )
}
