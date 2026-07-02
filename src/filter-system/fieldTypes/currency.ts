import type { FieldTypeDefinition, NumberRangeValue } from '../types'
import { toNumber } from '../utils/coerce'

/** Operator ids for currency / amount fields. */
export const CURRENCY_OPERATORS = {
  between: 'between',
} as const

const emptyRange = (): NumberRangeValue => ({ from: null, to: null })

/**
 * Amount ranges. Either bound may be left open, so "at least 1,000" and
 * "up to 5,000" are both expressible with a single operator.
 */
export const currencyFieldType: FieldTypeDefinition<NumberRangeValue> = {
  type: 'currency',
  operators: [{ id: CURRENCY_OPERATORS.between, label: 'Between' }],
  defaultOperator: CURRENCY_OPERATORS.between,
  emptyValue: emptyRange,
  validate: (value) => {
    const { from, to } = value
    if (from === null && to === null) return 'Enter a minimum or maximum amount'
    if (from !== null && to !== null && from > to) return 'Minimum cannot exceed maximum'
    return null
  },
  matches: (recordValue, _operator, value) => {
    const actual = toNumber(recordValue)
    if (actual === null) return false
    const { from, to } = value
    if (from !== null && actual < from) return false
    if (to !== null && actual > to) return false
    return true
  },
}
