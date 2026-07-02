import Autocomplete from '@mui/material/Autocomplete'
import Checkbox from '@mui/material/Checkbox'
import TextField from '@mui/material/TextField'
import type { FieldOption, MultiSelectFieldConfig } from '../../types'
import type { FilterInputProps } from './types'

/** Searchable multi-select with checkboxes for tag/array-style fields. */
export function MultiSelectFilterInput({ field, value, onChange, error }: FilterInputProps) {
  const { options } = field as MultiSelectFieldConfig
  const selectedValues = new Set((value as Array<string | number>).map(String))
  const selectedOptions = options.filter((option) => selectedValues.has(String(option.value)))

  return (
    <Autocomplete<FieldOption, true>
      multiple
      size="small"
      disableCloseOnSelect
      options={options}
      value={selectedOptions}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, current) => String(option.value) === String(current.value)}
      onChange={(_event, next) => onChange(next.map((option) => option.value))}
      renderOption={(props, option, { selected }) => {
        const { key, ...liProps } = props
        return (
          <li key={key} {...liProps}>
            <Checkbox checked={selected} size="small" sx={{ mr: 1 }} />
            {option.label}
          </li>
        )
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={selectedOptions.length === 0 ? 'Select options…' : undefined}
          error={Boolean(error)}
          helperText={error ?? ' '}
        />
      )}
    />
  )
}
