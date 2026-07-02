import type { FieldType, FieldTypeDefinition, FilterValue } from '../types'
import { textFieldType } from './text'
import { numberFieldType } from './number'
import { dateFieldType } from './date'
import { currencyFieldType } from './currency'
import { selectFieldType } from './select'
import { multiSelectFieldType } from './multiSelect'
import { booleanFieldType } from './boolean'

/**
 * The field-type registry — the single extension point of the library.
 *
 * Every piece of per-type behaviour (operators, defaults, validation, matching)
 * is looked up here by `FieldType`. Supporting a brand-new field type is purely
 * additive: implement {@link FieldTypeDefinition} and `registerFieldType(...)` it,
 * with zero changes to the engine, hooks or existing types.
 */
const registry = new Map<FieldType, FieldTypeDefinition<FilterValue>>()

/**
 * Register (or override) the definition for a field type. The generic keeps each
 * definition strongly typed at the call site while it is stored behind the
 * uniform `FilterValue` boundary the engine consumes.
 */
export function registerFieldType<V extends FilterValue>(def: FieldTypeDefinition<V>): void {
  registry.set(def.type, def as unknown as FieldTypeDefinition<FilterValue>)
}

/** Resolve the definition for a field type. Throws for unregistered types. */
export function getFieldTypeDefinition(type: FieldType): FieldTypeDefinition<FilterValue> {
  const def = registry.get(type)
  if (!def) throw new Error(`No field type is registered for "${type}".`)
  return def
}

// Register the built-in field types.
registerFieldType(textFieldType)
registerFieldType(numberFieldType)
registerFieldType(dateFieldType)
registerFieldType(currencyFieldType)
registerFieldType(selectFieldType)
registerFieldType(multiSelectFieldType)
registerFieldType(booleanFieldType)
