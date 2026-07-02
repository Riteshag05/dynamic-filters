/**
 * Public API of the dynamic filter system.
 *
 * Consumers should only need these exports:
 *   1. describe a table as `FieldConfig[]`
 *   2. drive state with `useFilters`
 *   3. render `<FilterPanel />`
 *   4. filter data with `applyFilters`
 * Everything else (per-type operators, inputs, matching) is internal detail.
 */

// Types
export type {
  FieldConfig,
  FieldOption,
  FieldType,
  FilterCondition,
  FilterValue,
  OperatorDefinition,
  OperatorId,
  RangeValue,
  DateRangeValue,
  NumberRangeValue,
  FieldTypeDefinition,
  TextFieldConfig,
  NumberFieldConfig,
  DateFieldConfig,
  CurrencyFieldConfig,
  SelectFieldConfig,
  MultiSelectFieldConfig,
  BooleanFieldConfig,
} from './types'

// State + engine
export { useFilters } from './hooks/useFilters'
export type { FilterController, UseFiltersOptions } from './hooks/useFilters'
export { useDebouncedValue } from './hooks/useDebouncedValue'
export { applyFilters } from './engine/applyFilters'
export { getValueByPath } from './engine/getValueByPath'

// Extension point
export { getFieldTypeDefinition, registerFieldType } from './fieldTypes/registry'

// UI
export { FilterPanel } from './components/FilterPanel'
export { ActiveFilterSummary } from './components/ActiveFilterSummary'

// Formatting helpers reused by table cells / summaries
export { formatCurrency, describeCondition } from './utils/format'
