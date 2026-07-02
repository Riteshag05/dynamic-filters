import type { FieldConfig, FilterCondition } from '../types'
import { getFieldTypeDefinition } from '../fieldTypes/registry'
import { getValueByPath } from './getValueByPath'

/**
 * Apply a set of filter conditions to a dataset.
 *
 * Combination semantics (the standard "query builder" model):
 *   - conditions on the **same field** are OR-ed together
 *   - the resulting per-field groups are AND-ed together
 *
 * e.g. `(department is Sales OR department is Design) AND (salary ≥ 80,000)`.
 *
 * Performance: each condition is validated and compiled into a predicate **once**
 * (not per row). Field lookups and the field/operator resolution therefore happen
 * O(conditions) times rather than O(conditions × rows). Invalid or incomplete
 * conditions are skipped so the table stays usable while a filter is mid-edit.
 */
export function applyFilters<T>(
  data: readonly T[],
  conditions: readonly FilterCondition[],
  fields: readonly FieldConfig[],
): T[] {
  const fieldsByKey = new Map(fields.map((field) => [field.key, field]))

  // Group compiled predicates by field key (OR within a group).
  const groups = new Map<string, Array<(row: T) => boolean>>()

  for (const condition of conditions) {
    const field = fieldsByKey.get(condition.field)
    if (!field) continue

    const definition = getFieldTypeDefinition(field.type)
    // Ignore conditions the user hasn't finished filling in.
    if (definition.validate(condition.value, condition.operator) !== null) continue

    const predicate = (row: T): boolean =>
      definition.matches(getValueByPath(row, field.key), condition.operator, condition.value)

    const existing = groups.get(field.key)
    if (existing) existing.push(predicate)
    else groups.set(field.key, [predicate])
  }

  // No active conditions → return a shallow copy so callers can freely sort it.
  if (groups.size === 0) return [...data]

  const groupedPredicates = [...groups.values()]

  return data.filter((row) =>
    // AND across field groups, OR within each group.
    groupedPredicates.every((predicates) => predicates.some((predicate) => predicate(row))),
  )
}
