import employees from '@/data/employees.json'
import transactions from '@/data/transactions.json'

/** Datasets exposed by the demo. */
export type DatasetKey = 'employees' | 'transactions'

/**
 * Data bundled with the app. Used as an offline fallback so the deployed static
 * demo works without a running API, and as the source of truth for types.
 */
const bundled: Record<DatasetKey, unknown[]> = {
  employees,
  transactions,
}

/**
 * Whether to load data over the mock HTTP API. Opt-in via `VITE_USE_MOCK_API=true`
 * (see `npm run dev:mock`). When off — the default — data is read straight from
 * the bundled JSON, so `npm run dev` needs no server and logs no proxy errors.
 */
const useMockApi = import.meta.env.VITE_USE_MOCK_API === 'true'

/**
 * Load a dataset. Prefers the mock API when enabled, and transparently falls back
 * to the bundled JSON if the API is unavailable (offline / static deploy), so the
 * app is always functional.
 */
export async function loadDataset<T>(key: DatasetKey): Promise<T[]> {
  if (!useMockApi) return bundled[key] as T[]

  try {
    const response = await fetch(`/api/${key}`, { headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`)

    const payload: unknown = await response.json()
    const rows = Array.isArray(payload) ? payload : (payload as { data?: unknown[] }).data
    if (!Array.isArray(rows)) throw new Error('Unexpected API response shape')

    return rows as T[]
  } catch {
    return bundled[key] as T[]
  }
}
