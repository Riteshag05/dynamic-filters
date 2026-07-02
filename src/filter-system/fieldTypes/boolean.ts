import type { FieldTypeDefinition } from '../types'
import { toBoolean } from '../utils/coerce'

/** Operator ids for boolean fields. */
export const BOOLEAN_OPERATORS = {
  is: 'is',
} as const

/**
 * True/false matching. The value always holds a concrete boolean (driven by a
 * toggle), so a boolean condition is complete the moment it is added.
 */
export const booleanFieldType: FieldTypeDefinition<boolean> = {
  type: 'boolean',
  operators: [{ id: BOOLEAN_OPERATORS.is, label: 'Is' }],
  defaultOperator: BOOLEAN_OPERATORS.is,
  emptyValue: () => true,
  validate: () => null,
  matches: (recordValue, _operator, value) => {
    const actual = toBoolean(recordValue)
    if (actual === null) return false
    return actual === value
  },
}
