import Box from '@mui/material/Box'
import FormHelperText from '@mui/material/FormHelperText'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { DATE_OPERATORS } from '../../fieldTypes/date'
import type { DateRangeValue } from '../../types'
import { toDay, toISODate } from '../../utils/date'
import type { FilterInputProps } from './types'

const RELATIVE_OPERATORS = new Set<string>([
  DATE_OPERATORS.last7Days,
  DATE_OPERATORS.last30Days,
  DATE_OPERATORS.last90Days,
])

/**
 * Calendar-based date entry. The rendered control follows the operator:
 *   - `between`        → two date pickers (From / To)
 *   - `before`/`after` → a single date picker
 *   - relative windows → an informational note (no value to enter)
 */
export function DateRangeFilterInput({ operator, value, onChange, error }: FilterInputProps) {
  if (RELATIVE_OPERATORS.has(operator)) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
        Matches records within a rolling window ending today — no date to pick.
      </Typography>
    )
  }

  if (operator === DATE_OPERATORS.between) {
    const range = value as DateRangeValue
    return (
      <Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <DatePicker
            label="From"
            value={toDay(range.from)}
            onChange={(date) => onChange({ ...range, from: date ? toISODate(date) : null })}
            slotProps={{ textField: { size: 'small', fullWidth: true, error: Boolean(error) } }}
          />
          <Typography color="text.secondary">–</Typography>
          <DatePicker
            label="To"
            value={toDay(range.to)}
            onChange={(date) => onChange({ ...range, to: date ? toISODate(date) : null })}
            slotProps={{ textField: { size: 'small', fullWidth: true, error: Boolean(error) } }}
          />
        </Stack>
        <FormHelperText error={Boolean(error)}>{error ?? ' '}</FormHelperText>
      </Box>
    )
  }

  // before / after — a single date.
  return (
    <Box>
      <DatePicker
        value={toDay(value as string)}
        onChange={(date) => onChange(date ? toISODate(date) : '')}
        slotProps={{ textField: { size: 'small', fullWidth: true, error: Boolean(error) } }}
      />
      <FormHelperText error={Boolean(error)}>{error ?? ' '}</FormHelperText>
    </Box>
  )
}
