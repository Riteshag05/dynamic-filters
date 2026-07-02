import type { FieldTypeDefinition, NumberRangeValue } from '../types'
import { toNumber } from '../utils/coerce'

/** Operator ids for numeric fields. */
export const NUMBER_OPERATORS = {
  eq: 'eq',
  neq: 'neq',
  gt: 'gt',
  gte: 'gte',
  lt: 'lt',
  lte: 'lte',
  between: 'between',
} as const

/** A numeric condition value: a single number for comparisons, a range for `between`. */
type NumberValue = number | NumberRangeValue | null

const isRange = (value: NumberValue): value is NumberRangeValue =>
  value !== null && typeof value === 'object'

/**
 * Numeric comparison. Single-bound operators keep the value as `number | null`
 * (an empty input is an explicit "incomplete" state, not `0`); `between` uses an
 * open-ended `{ from, to }` range, mirroring how the date type varies its shape.
 */
export const numberFieldType: FieldTypeDefinition<NumberValue> = {
  type: 'number',
  operators: [
    { id: NUMBER_OPERATORS.eq, label: 'Equals' },
    { id: NUMBER_OPERATORS.neq, label: 'Not equal to' },
    { id: NUMBER_OPERATORS.gt, label: 'Greater than' },
    { id: NUMBER_OPERATORS.gte, label: 'Greater than or equal' },
    { id: NUMBER_OPERATORS.lt, label: 'Less than' },
    { id: NUMBER_OPERATORS.lte, label: 'Less than or equal' },
    { id: NUMBER_OPERATORS.between, label: 'Between' },
  ],
  defaultOperator: NUMBER_OPERATORS.gte,
  emptyValue: (operator) =>
    operator === NUMBER_OPERATORS.between ? { from: null, to: null } : null,
  validate: (value, operator) => {
    if (operator === NUMBER_OPERATORS.between) {
      if (!isRange(value)) return 'Enter a range'
      if (value.from === null && value.to === null) return 'Enter a minimum or maximum'
      if (value.from !== null && value.to !== null && value.from > value.to) {
        return 'Minimum cannot exceed maximum'
      }
      return null
    }
    return value === null || typeof value !== 'number' || Number.isNaN(value)
      ? 'Enter a valid number'
      : null
  },
  matches: (recordValue, operator, value) => {
    const actual = toNumber(recordValue)
    if (actual === null) return false

    if (operator === NUMBER_OPERATORS.between) {
      if (!isRange(value)) return true
      if (value.from !== null && actual < value.from) return false
      if (value.to !== null && actual > value.to) return false
      return true
    }

    if (typeof value !== 'number') return true
    switch (operator) {
      case NUMBER_OPERATORS.eq:
        return actual === value
      case NUMBER_OPERATORS.neq:
        return actual !== value
      case NUMBER_OPERATORS.gt:
        return actual > value
      case NUMBER_OPERATORS.gte:
        return actual >= value
      case NUMBER_OPERATORS.lt:
        return actual < value
      case NUMBER_OPERATORS.lte:
        return actual <= value
      default:
        return true
    }
  },
}
