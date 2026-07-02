/**
 * Core type model for the dynamic filter system.
 *
 * The whole library is driven by these types. A consumer describes their table
 * as a list of {@link FieldConfig} objects; everything else — which operators are
 * offered, which input is rendered, how a record is matched — is derived from the
 * field's `type` via the field-type registry. No field name (`status`, `salary`, …)
 * is ever hard-coded inside the library.
 */

/** Every field type the system knows how to render and filter. */
export const FIELD_TYPES = [
  'text',
  'number',
  'date',
  'currency',
  'select',
  'multiSelect',
  'boolean',
] as const

export type FieldType = (typeof FIELD_TYPES)[number]

/** A choice offered by `select` / `multiSelect` inputs. */
export interface FieldOption {
  label: string
  value: string | number
}

/** Properties shared by every field definition. */
interface FieldConfigBase {
  /**
   * Path to the value on a record. Supports dot notation for nested objects,
   * e.g. `"address.city"`.
   */
  key: string
  /** Human-readable label shown in the field picker and active-filter chips. */
  label: string
  type: FieldType
}

export interface TextFieldConfig extends FieldConfigBase {
  type: 'text'
}

export interface NumberFieldConfig extends FieldConfigBase {
  type: 'number'
  /** Optional unit rendered as a suffix inside the input (e.g. "yrs"). */
  unit?: string
}

export interface DateFieldConfig extends FieldConfigBase {
  type: 'date'
}

export interface CurrencyFieldConfig extends FieldConfigBase {
  type: 'currency'
  /** ISO 4217 code used for display formatting. Defaults to `"USD"`. */
  currency?: string
  /** BCP 47 locale used for number formatting. Defaults to `"en-US"`. */
  locale?: string
}

export interface SelectFieldConfig extends FieldConfigBase {
  type: 'select'
  options: FieldOption[]
}

export interface MultiSelectFieldConfig extends FieldConfigBase {
  type: 'multiSelect'
  options: FieldOption[]
}

export interface BooleanFieldConfig extends FieldConfigBase {
  type: 'boolean'
  /** Label for the `true` state. Defaults to `"True"`. */
  trueLabel?: string
  /** Label for the `false` state. Defaults to `"False"`. */
  falseLabel?: string
}

/** Discriminated union of all field definitions — the public configuration shape. */
export type FieldConfig =
  | TextFieldConfig
  | NumberFieldConfig
  | DateFieldConfig
  | CurrencyFieldConfig
  | SelectFieldConfig
  | MultiSelectFieldConfig
  | BooleanFieldConfig

/** An inclusive range value; either bound may be open (`null`). */
export interface RangeValue<T> {
  from: T | null
  to: T | null
}

/** Dates are stored as `yyyy-MM-dd` strings so filter state is JSON-serialisable. */
export type DateRangeValue = RangeValue<string>
export type NumberRangeValue = RangeValue<number>

/**
 * The value carried by a filter condition. Its concrete shape depends on the
 * field type + operator and is interpreted by that field type's definition.
 */
export type FilterValue =
  | string
  | number
  | boolean
  | null
  | Array<string | number>
  | DateRangeValue
  | NumberRangeValue

export type OperatorId = string

export interface OperatorDefinition {
  id: OperatorId
  label: string
}

/** A single user-authored filter condition. */
export interface FilterCondition {
  /** Stable id used for React keys and targeted updates. */
  id: string
  /** `key` of the {@link FieldConfig} this condition targets. */
  field: string
  /** Selected operator id (must belong to the field type's operator set). */
  operator: OperatorId
  /** Operator-specific value. */
  value: FilterValue
}

/**
 * The contract every field type implements. This is where all per-type logic
 * lives: available operators, default/empty values, validation and matching.
 * Adding a new field type means adding one object that satisfies this interface.
 *
 * Deliberately free of any React / UI concerns — inputs are handled separately
 * in the components layer so this remains pure, tree-shakeable and unit-testable.
 */
export interface FieldTypeDefinition<TValue extends FilterValue = FilterValue> {
  type: FieldType
  /** Operators offered for this type, in display order. */
  operators: OperatorDefinition[]
  /** Operator pre-selected when a field of this type is first added. */
  defaultOperator: OperatorId
  /** Produce an empty value appropriate for the given operator. */
  emptyValue: (operator: OperatorId) => TValue
  /**
   * Validate a condition value.
   * @returns `null` when the value is complete and usable, otherwise a
   *          human-readable message describing what is missing.
   */
  validate: (value: TValue, operator: OperatorId) => string | null
  /**
   * Decide whether a single record satisfies this condition.
   * @param recordValue value already resolved from the record via the field key
   *                    (may be `undefined`, `null`, an array or a nested value).
   */
  matches: (recordValue: unknown, operator: OperatorId, value: TValue) => boolean
}
