import { subDays } from 'date-fns'
import type { DateRangeValue, FieldTypeDefinition, FilterValue } from '../types'
import { toDay } from '../utils/date'

/** Operator ids for date fields. */
export const DATE_OPERATORS = {
  between: 'between',
  before: 'before',
  after: 'after',
  last7Days: 'last7Days',
  last30Days: 'last30Days',
  last90Days: 'last90Days',
} as const

/** Operators that compare against a rolling window ending today. */
const RELATIVE_WINDOWS: Record<string, number> = {
  [DATE_OPERATORS.last7Days]: 7,
  [DATE_OPERATORS.last30Days]: 30,
  [DATE_OPERATORS.last90Days]: 90,
}

const isRange = (op: string): boolean => op === DATE_OPERATORS.between
const isSingle = (op: string): boolean =>
  op === DATE_OPERATORS.before || op === DATE_OPERATORS.after

/**
 * Date filtering at day granularity. The stored value shape depends on the
 * operator — a range object for `between`, a single ISO string for
 * `before`/`after`, and no value at all for the relative windows — which is why
 * `emptyValue` and the matcher both branch on the operator.
 */
export const dateFieldType: FieldTypeDefinition<FilterValue> = {
  type: 'date',
  operators: [
    { id: DATE_OPERATORS.between, label: 'Between' },
    { id: DATE_OPERATORS.before, label: 'Before' },
    { id: DATE_OPERATORS.after, label: 'After' },
    { id: DATE_OPERATORS.last7Days, label: 'In the last 7 days' },
    { id: DATE_OPERATORS.last30Days, label: 'In the last 30 days' },
    { id: DATE_OPERATORS.last90Days, label: 'In the last 90 days' },
  ],
  defaultOperator: DATE_OPERATORS.between,
  emptyValue: (operator) => {
    if (isRange(operator)) return { from: null, to: null } satisfies DateRangeValue
    if (isSingle(operator)) return ''
    return null // relative windows carry no value
  },
  validate: (value, operator) => {
    if (operator in RELATIVE_WINDOWS) return null

    if (isRange(operator)) {
      const { from, to } = value as DateRangeValue
      if (!from && !to) return 'Choose a start or end date'
      if (from && to && toDay(from)! > toDay(to)!) return 'Start date must be before end date'
      return null
    }

    // before / after — a single date is required.
    return value ? null : 'Choose a date'
  },
  matches: (recordValue, operator, value) => {
    const actual = toDay(recordValue)
    if (!actual) return false

    const windowDays = RELATIVE_WINDOWS[operator]
    if (windowDays !== undefined) {
      const today = toDay(new Date())!
      const start = subDays(today, windowDays)
      return actual >= start && actual <= today
    }

    if (isRange(operator)) {
      const { from, to } = value as DateRangeValue
      const fromDay = toDay(from)
      const toDayValue = toDay(to)
      if (fromDay && actual < fromDay) return false
      if (toDayValue && actual > toDayValue) return false
      return true
    }

    const target = toDay(value as string)
    if (!target) return false
    if (operator === DATE_OPERATORS.before) return actual < target
    if (operator === DATE_OPERATORS.after) return actual > target
    return true
  },
}
