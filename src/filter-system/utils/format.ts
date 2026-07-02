import type {
  CurrencyFieldConfig,
  FieldConfig,
  FilterCondition,
  MultiSelectFieldConfig,
  NumberRangeValue,
  RangeValue,
  SelectFieldConfig,
} from '../types'
import { getFieldTypeDefinition } from '../fieldTypes/registry'

/** Format a number as a currency string, tolerating nullish input. */
export function formatCurrency(
  value: number | null | undefined,
  currency = 'USD',
  locale = 'en-US',
): string {
  if (value == null || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

/** Look up the display label for an option value on a select/multi-select field. */
function optionLabel(
  field: SelectFieldConfig | MultiSelectFieldConfig,
  value: string | number,
): string {
  return field.options.find((option) => String(option.value) === String(value))?.label ?? String(value)
}

/** Render a numeric range like `$1,000 – $5,000`, `≥ $1,000` or `≤ $5,000`. */
function describeRange(range: RangeValue<number>, format: (n: number) => string): string {
  const { from, to } = range
  if (from !== null && to !== null) return `${format(from)} – ${format(to)}`
  if (from !== null) return `≥ ${format(from)}`
  if (to !== null) return `≤ ${format(to)}`
  return ''
}

/** Produce the value portion of an active-filter chip for a condition. */
function describeValue(field: FieldConfig, condition: FilterCondition): string {
  const { value } = condition
  switch (field.type) {
    case 'number':
      if (value !== null && typeof value === 'object' && 'from' in value) {
        return describeRange(value as NumberRangeValue, (n) => n.toLocaleString())
      }
      return value == null ? '' : String(value)
    case 'currency': {
      const currency = (field as CurrencyFieldConfig).currency
      const locale = (field as CurrencyFieldConfig).locale
      return describeRange(value as NumberRangeValue, (n) => formatCurrency(n, currency, locale))
    }
    case 'date': {
      if (value && typeof value === 'object' && 'from' in value) {
        const { from, to } = value as RangeValue<string>
        if (from && to) return `${from} → ${to}`
        return from ?? to ?? ''
      }
      return typeof value === 'string' ? value : ''
    }
    case 'select':
      return value === null ? '' : optionLabel(field, value as string | number)
    case 'multiSelect':
      return Array.isArray(value) ? value.map((v) => optionLabel(field, v)).join(', ') : ''
    case 'boolean':
      return value ? (field.trueLabel ?? 'True') : (field.falseLabel ?? 'False')
    default:
      return value == null ? '' : String(value)
  }
}

/**
 * Human-readable one-line summary of a condition, used for the active-filter
 * chips, e.g. `Department is any of Sales, Design`.
 */
export function describeCondition(field: FieldConfig, condition: FilterCondition): string {
  const definition = getFieldTypeDefinition(field.type)
  const operatorLabel =
    definition.operators.find((op) => op.id === condition.operator)?.label ?? condition.operator
  const valuePart = describeValue(field, condition)
  return [field.label, operatorLabel.toLowerCase(), valuePart].filter(Boolean).join(' ')
}
