import type { FieldConfig } from '@/filter-system'
import { distinctOptions } from '@/lib/deriveOptions'
import employees from '@/data/employees.json'

/**
 * Filter definition for the Employees table.
 *
 * This is the *entire* integration surface: a plain array of field descriptors.
 * The filter panel, operators, inputs and matching logic are all derived from
 * the `type` of each field — nothing here touches the filter internals.
 * Select/multi-select options are derived from the data so they never drift.
 */
export const employeeFilterFields: FieldConfig[] = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'email', label: 'Email', type: 'text' },
  { key: 'department', label: 'Department', type: 'select', options: distinctOptions(employees, 'department') },
  { key: 'role', label: 'Role', type: 'select', options: distinctOptions(employees, 'role') },
  { key: 'salary', label: 'Salary', type: 'currency', currency: 'USD' },
  { key: 'skills', label: 'Skills', type: 'multiSelect', options: distinctOptions(employees, 'skills') },
  { key: 'isActive', label: 'Status', type: 'boolean', trueLabel: 'Active', falseLabel: 'Inactive' },
  { key: 'projects', label: 'Projects', type: 'number' },
  { key: 'performanceRating', label: 'Performance', type: 'number' },
  { key: 'joinDate', label: 'Join date', type: 'date' },
  { key: 'lastReview', label: 'Last review', type: 'date' },
  // Nested fields via dot notation — filtering works exactly the same.
  { key: 'address.city', label: 'City', type: 'select', options: distinctOptions(employees, 'address.city') },
  { key: 'address.country', label: 'Country', type: 'select', options: distinctOptions(employees, 'address.country') },
]
