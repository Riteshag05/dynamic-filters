import type { FieldConfig, FilterValue, OperatorId } from '../../types'

/**
 * Contract shared by every filter-value input. The dispatcher
 * ({@link FilterValueInput}) picks the concrete input from `field.type`; each
 * input narrows `field`/`value` to the shape it understands.
 */
export interface FilterInputProps<TField extends FieldConfig = FieldConfig> {
  field: TField
  operator: OperatorId
  value: FilterValue
  onChange: (value: FilterValue) => void
  /** Validation message when the value is incomplete/invalid, else null. */
  error?: string | null
}
