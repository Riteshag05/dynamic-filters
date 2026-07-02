import Box from '@mui/material/Box'
import FormHelperText from '@mui/material/FormHelperText'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { NumberFieldConfig, NumberRangeValue } from '../../types'
import { NUMBER_OPERATORS } from '../../fieldTypes/number'
import type { FilterInputProps } from './types'

const toBound = (raw: string): number | null => (raw === '' ? null : Number(raw))

/**
 * Numeric entry. A single validated field for comparison operators, or a pair
 * of min/max fields for `between`. Empty inputs map to `null` (an explicit
 * "no value" state).
 */
export function NumberFilterInput({ field, operator, value, onChange, error }: FilterInputProps) {
  const { unit } = field as NumberFieldConfig
  const endAdornment = unit ? <InputAdornment position="end">{unit}</InputAdornment> : undefined

  if (operator === NUMBER_OPERATORS.between) {
    const range = value as NumberRangeValue
    const update = (patch: Partial<NumberRangeValue>) => onChange({ ...range, ...patch })
    return (
      <Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Min"
            value={range.from === null ? '' : String(range.from)}
            onChange={(event) => update({ from: toBound(event.target.value) })}
            error={Boolean(error)}
            slotProps={{ input: { endAdornment }, htmlInput: { inputMode: 'decimal' } }}
          />
          <Typography color="text.secondary">–</Typography>
          <TextField
            size="small"
            fullWidth
            type="number"
            label="Max"
            value={range.to === null ? '' : String(range.to)}
            onChange={(event) => update({ to: toBound(event.target.value) })}
            error={Boolean(error)}
            slotProps={{ input: { endAdornment }, htmlInput: { inputMode: 'decimal' } }}
          />
        </Stack>
        <FormHelperText error={Boolean(error)}>{error ?? ' '}</FormHelperText>
      </Box>
    )
  }

  return (
    <TextField
      size="small"
      fullWidth
      type="number"
      value={value === null || value === undefined ? '' : String(value)}
      onChange={(event) => onChange(toBound(event.target.value))}
      placeholder="0"
      error={Boolean(error)}
      helperText={error ?? ' '}
      slotProps={{
        input: { endAdornment },
        htmlInput: { inputMode: 'decimal', 'aria-label': `${field.label} value` },
      }}
    />
  )
}
