import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { FieldConfig, OperatorId } from '../types'
import { getFieldTypeDefinition } from '../fieldTypes/registry'

interface OperatorSelectProps {
  field: FieldConfig
  value: OperatorId
  onChange: (operator: OperatorId) => void
}

/** Offers the operators valid for the selected field's type. */
export function OperatorSelect({ field, value, onChange }: OperatorSelectProps) {
  const { operators } = getFieldTypeDefinition(field.type)
  return (
    <TextField
      select
      size="small"
      label="Condition"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ minWidth: 180 }}
      disabled={operators.length <= 1}
    >
      {operators.map((operator) => (
        <MenuItem key={operator.id} value={operator.id}>
          {operator.label}
        </MenuItem>
      ))}
    </TextField>
  )
}
