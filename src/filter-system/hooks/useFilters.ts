import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FieldConfig, FilterCondition, FilterValue, OperatorId } from '../types'
import { getFieldTypeDefinition } from '../fieldTypes/registry'
import { createId } from '../utils/id'

/**
 * Everything a filter UI needs to read and mutate filter state. The panel and
 * rows depend on this interface, not on the hook itself, so filter state could
 * be provided by a different implementation (e.g. a URL sync) without touching
 * the components.
 */
export interface FilterController {
  /** All conditions, including partially-filled ones being edited. */
  conditions: FilterCondition[]
  /** Validation message per condition id (`null` when valid). */
  errors: Record<string, string | null>
  /** Only the conditions that are complete and safe to apply. */
  validConditions: FilterCondition[]
  /** Count of active (valid) conditions. */
  activeCount: number
  add: (fieldKey?: string) => void
  setField: (id: string, fieldKey: string) => void
  setOperator: (id: string, operator: OperatorId) => void
  setValue: (id: string, value: FilterValue) => void
  remove: (id: string) => void
  clear: () => void
}

export interface UseFiltersOptions {
  /** Field definitions the filters operate on. */
  fields: FieldConfig[]
  /** localStorage key. When provided, filter state survives reloads. */
  storageKey?: string
}

/** Broad structural "kind" of a value, used to decide when to reset it. */
function valueKind(value: FilterValue): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  if (typeof value === 'object') return 'range'
  return typeof value
}

/** Build a fresh, empty condition for a field. */
function createCondition(field: FieldConfig): FilterCondition {
  const definition = getFieldTypeDefinition(field.type)
  return {
    id: createId(),
    field: field.key,
    operator: definition.defaultOperator,
    value: definition.emptyValue(definition.defaultOperator),
  }
}

/** Load persisted conditions, dropping any that reference unknown fields. */
function loadPersisted(storageKey: string | undefined, validKeys: Set<string>): FilterCondition[] {
  if (!storageKey || typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is FilterCondition =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as FilterCondition).field === 'string' &&
        validKeys.has((item as FilterCondition).field),
    )
  } catch {
    return []
  }
}

/**
 * Manage the list of filter conditions: add, edit, validate and (optionally)
 * persist. Changing a field resets the operator/value to that type's defaults;
 * changing an operator preserves the current value only when the two operators
 * share the same value shape (so a filled date range isn't lost when toggling
 * "Before" ↔ "After", but is cleared when toggling to "Between").
 */
export function useFilters({ fields, storageKey }: UseFiltersOptions): FilterController {
  const fieldsByKey = useMemo(() => new Map(fields.map((f) => [f.key, f])), [fields])

  const [conditions, setConditions] = useState<FilterCondition[]>(() =>
    loadPersisted(storageKey, new Set(fields.map((f) => f.key))),
  )

  // Persist on change (debounced to the render, which is plenty for this).
  const storageKeyRef = useRef(storageKey)
  storageKeyRef.current = storageKey
  useEffect(() => {
    const key = storageKeyRef.current
    if (!key || typeof window === 'undefined') return
    try {
      if (conditions.length === 0) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, JSON.stringify(conditions))
    } catch {
      // Ignore storage failures (quota / privacy mode) — persistence is a bonus.
    }
  }, [conditions])

  const add = useCallback(
    (fieldKey?: string) => {
      const field = fieldKey ? fieldsByKey.get(fieldKey) : fields[0]
      if (!field) return
      setConditions((prev) => [...prev, createCondition(field)])
    },
    [fields, fieldsByKey],
  )

  const setField = useCallback(
    (id: string, fieldKey: string) => {
      const field = fieldsByKey.get(fieldKey)
      if (!field) return
      setConditions((prev) =>
        prev.map((condition) =>
          condition.id === id ? { ...createCondition(field), id } : condition,
        ),
      )
    },
    [fieldsByKey],
  )

  const setOperator = useCallback(
    (id: string, operator: OperatorId) => {
      setConditions((prev) =>
        prev.map((condition) => {
          if (condition.id !== id) return condition
          const field = fieldsByKey.get(condition.field)
          if (!field) return condition
          const definition = getFieldTypeDefinition(field.type)
          const nextEmpty = definition.emptyValue(operator)
          // Keep the typed value only if the new operator expects the same shape.
          const value =
            valueKind(condition.value) === valueKind(nextEmpty) ? condition.value : nextEmpty
          return { ...condition, operator, value }
        }),
      )
    },
    [fieldsByKey],
  )

  const setValue = useCallback((id: string, value: FilterValue) => {
    setConditions((prev) =>
      prev.map((condition) => (condition.id === id ? { ...condition, value } : condition)),
    )
  }, [])

  const remove = useCallback((id: string) => {
    setConditions((prev) => prev.filter((condition) => condition.id !== id))
  }, [])

  const clear = useCallback(() => setConditions([]), [])

  const errors = useMemo<Record<string, string | null>>(() => {
    const result: Record<string, string | null> = {}
    for (const condition of conditions) {
      const field = fieldsByKey.get(condition.field)
      result[condition.id] = field
        ? getFieldTypeDefinition(field.type).validate(condition.value, condition.operator)
        : 'Unknown field'
    }
    return result
  }, [conditions, fieldsByKey])

  const validConditions = useMemo(
    () => conditions.filter((condition) => errors[condition.id] === null),
    [conditions, errors],
  )

  return {
    conditions,
    errors,
    validConditions,
    activeCount: validConditions.length,
    add,
    setField,
    setOperator,
    setValue,
    remove,
    clear,
  }
}
