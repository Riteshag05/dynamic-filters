import { useEffect, useState } from 'react'

/**
 * Returns a copy of `value` that only updates after it has stopped changing for
 * `delay` ms. Used to keep filter inputs feeling instant while deferring the
 * (potentially expensive) re-filter until the user pauses typing.
 */
export function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}
