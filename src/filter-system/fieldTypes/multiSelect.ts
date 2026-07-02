import type { FieldTypeDefinition } from '../types'
import { toStringSet } from '../utils/coerce'

/** Operator ids for multi-select fields. */
export const MULTI_SELECT_OPERATORS = {
  in: 'in',
  notIn: 'notIn',
  containsAll: 'containsAll',
} as const

/**
 * Set membership matching. This intentionally works for two shapes of record
 * value:
 *   - a scalar (e.g. `department`)   → treated as a one-element set
 *   - an array  (e.g. `skills[]`)    → treated as its own set
 * so "In" means _contains any_ and "Contains all" means _contains every_
 * selected option — covering both single-value and array/tag columns.
 */
export const multiSelectFieldType: FieldTypeDefinition<Array<string | number>> = {
  type: 'multiSelect',
  operators: [
    { id: MULTI_SELECT_OPERATORS.in, label: 'Is any of' },
    { id: MULTI_SELECT_OPERATORS.notIn, label: 'Is none of' },
    { id: MULTI_SELECT_OPERATORS.containsAll, label: 'Contains all of' },
  ],
  defaultOperator: MULTI_SELECT_OPERATORS.in,
  emptyValue: () => [],
  validate: (value) => (value.length === 0 ? 'Select at least one option' : null),
  matches: (recordValue, operator, value) => {
    if (value.length === 0) return true
    const recordSet = new Set(toStringSet(recordValue))
    const selected = value.map((item) => String(item).toLowerCase())

    switch (operator) {
      case MULTI_SELECT_OPERATORS.in:
        return selected.some((item) => recordSet.has(item))
      case MULTI_SELECT_OPERATORS.notIn:
        return !selected.some((item) => recordSet.has(item))
      case MULTI_SELECT_OPERATORS.containsAll:
        return selected.every((item) => recordSet.has(item))
      default:
        return true
    }
  },
}
