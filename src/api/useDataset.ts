import { useEffect, useState } from 'react'
import { loadDataset, type DatasetKey } from './loadDataset'

export type { DatasetKey }

interface DatasetState<T> {
  rows: T[]
  loading: boolean
  error: string | null
}

/**
 * Loads a dataset for the given key and tracks loading/error state. Refetches
 * when the key changes and ignores results from a stale request if the key
 * switches mid-flight.
 */
export function useDataset<T>(key: DatasetKey): DatasetState<T> {
  const [state, setState] = useState<DatasetState<T>>({ rows: [], loading: true, error: null })

  useEffect(() => {
    let active = true
    setState({ rows: [], loading: true, error: null })

    loadDataset<T>(key)
      .then((rows) => {
        if (active) setState({ rows, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error ? error.message : 'Failed to load data'
          setState({ rows: [], loading: false, error: message })
        }
      })

    return () => {
      active = false
    }
  }, [key])

  return state
}
