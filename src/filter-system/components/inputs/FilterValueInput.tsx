import { BooleanFilterInput } from './BooleanFilterInput'
import { CurrencyRangeFilterInput } from './CurrencyRangeFilterInput'
import { DateRangeFilterInput } from './DateRangeFilterInput'
import { MultiSelectFilterInput } from './MultiSelectFilterInput'
import { NumberFilterInput } from './NumberFilterInput'
import { SelectFilterInput } from './SelectFilterInput'
import { TextFilterInput } from './TextFilterInput'
import type { FilterInputProps } from './types'

/**
 * Renders the value input appropriate for a field's type. This is the single
 * place UI branches on field type — adding an input for a new type means adding
 * one `case` here (and its logic in the field-type registry).
 */
export function FilterValueInput(props: FilterInputProps) {
  switch (props.field.type) {
    case 'text':
      return <TextFilterInput {...props} />
    case 'number':
      return <NumberFilterInput {...props} />
    case 'currency':
      return <CurrencyRangeFilterInput {...props} />
    case 'date':
      return <DateRangeFilterInput {...props} />
    case 'select':
      return <SelectFilterInput {...props} />
    case 'multiSelect':
      return <MultiSelectFilterInput {...props} />
    case 'boolean':
      return <BooleanFilterInput {...props} />
    default:
      return null
  }
}
