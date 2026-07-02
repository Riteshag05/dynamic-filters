import Box from '@mui/material/Box'
import FormHelperText from '@mui/material/FormHelperText'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { CurrencyFieldConfig, NumberRangeValue } from '../../types'
import type { FilterInputProps } from './types'

/** Resolve the currency symbol (e.g. `$`, `₹`) for the field's currency/locale. */
function currencySymbol(currency: string, locale: string): string {
  const parts = new Intl.NumberFormat(locale, { style: 'currency', currency }).formatToParts(0)
  return parts.find((part) => part.type === 'currency')?.value ?? currency
}

/** Min/max amount entry for currency fields. Either bound may be left blank. */
export function CurrencyRangeFilterInput({ field, value, onChange, error }: FilterInputProps) {
  const { currency = 'USD', locale = 'en-US' } = field as CurrencyFieldConfig
  const range = value as NumberRangeValue
  const symbol = currencySymbol(currency, locale)

  const update = (patch: Partial<NumberRangeValue>) => onChange({ ...range, ...patch })
  const toBound = (raw: string): number | null => (raw === '' ? null : Number(raw))

  const bound = (
    label: string,
    current: number | null,
    onCommit: (next: number | null) => void,
  ) => (
    <TextField
      size="small"
      fullWidth
      type="number"
      label={label}
      value={current === null ? '' : String(current)}
      onChange={(event) => onCommit(toBound(event.target.value))}
      error={Boolean(error)}
      slotProps={{
        input: { startAdornment: <InputAdornment position="start">{symbol}</InputAdornment> },
        htmlInput: { inputMode: 'decimal', 'aria-label': `${field.label} ${label.toLowerCase()}` },
      }}
    />
  )

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        {bound('Min', range.from, (next) => update({ from: next }))}
        <Typography color="text.secondary">–</Typography>
        {bound('Max', range.to, (next) => update({ to: next }))}
      </Stack>
      <FormHelperText error={Boolean(error)}>{error ?? ' '}</FormHelperText>
    </Box>
  )
}
