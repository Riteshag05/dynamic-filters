import type { FieldTypeDefinition } from '../types'

/** Operator ids for single-select fields. */
export const SELECT_OPERATORS = {
  is: 'is',
  isNot: 'isNot',
} as const

/**
 * Single-choice matching. Values are compared as strings so a numeric option
 * value (e.g. a status code) still matches a stringified record value.
 */
export const selectFieldType: FieldTypeDefinition<string | number | null> = {
  type: 'select',
  operators: [
    { id: SELECT_OPERATORS.is, label: 'Is' },
    { id: SELECT_OPERATORS.isNot, label: 'Is not' },
  ],
  defaultOperator: SELECT_OPERATORS.is,
  emptyValue: () => null,
  validate: (value) => (value === null || value === '' ? 'Select an option' : null),
  matches: (recordValue, operator, value) => {
    if (value === null) return true
    const equal = String(recordValue) === String(value)
    return operator === SELECT_OPERATORS.isNot ? !equal : equal
  },
}
