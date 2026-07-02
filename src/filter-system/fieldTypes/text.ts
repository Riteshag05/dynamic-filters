import type { FieldTypeDefinition } from '../types'
import { toComparableString } from '../utils/coerce'

/** Operator ids for text fields. */
export const TEXT_OPERATORS = {
  equals: 'equals',
  contains: 'contains',
  startsWith: 'startsWith',
  endsWith: 'endsWith',
  notContains: 'notContains',
} as const

/**
 * Free-text matching. All comparisons are case-insensitive; a missing record
 * value is treated as the empty string.
 */
export const textFieldType: FieldTypeDefinition<string> = {
  type: 'text',
  operators: [
    { id: TEXT_OPERATORS.contains, label: 'Contains' },
    { id: TEXT_OPERATORS.equals, label: 'Equals' },
    { id: TEXT_OPERATORS.startsWith, label: 'Starts with' },
    { id: TEXT_OPERATORS.endsWith, label: 'Ends with' },
    { id: TEXT_OPERATORS.notContains, label: 'Does not contain' },
  ],
  defaultOperator: TEXT_OPERATORS.contains,
  emptyValue: () => '',
  validate: (value) => (value.trim() === '' ? 'Enter a value' : null),
  matches: (recordValue, operator, value) => {
    const haystack = toComparableString(recordValue)
    const needle = value.toLowerCase()
    switch (operator) {
      case TEXT_OPERATORS.equals:
        return haystack === needle
      case TEXT_OPERATORS.contains:
        return haystack.includes(needle)
      case TEXT_OPERATORS.startsWith:
        return haystack.startsWith(needle)
      case TEXT_OPERATORS.endsWith:
        return haystack.endsWith(needle)
      case TEXT_OPERATORS.notContains:
        return !haystack.includes(needle)
      default:
        return true
    }
  },
}
