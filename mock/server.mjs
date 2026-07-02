/**
 * Local mock API backed by the sample JSON files, powered by `mock-json-api`.
 *
 * Run alongside the dev server:  `npm run mock`  (serves on :3001).
 * Vite proxies `/api/*` here (see vite.config.ts). If this server is not
 * running — e.g. on the deployed static demo — the client falls back to the
 * JSON bundled with the app, so the UI works either way.
 */
import mock from 'mock-json-api'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const dataDir = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data')
const readJson = (file) => readFileSync(resolve(dataDir, file), 'utf-8')

const mockApi = mock({
  mockRoutes: [
    {
      name: 'listEmployees',
      mockRoute: '/api/employees',
      method: 'GET',
      testScope: 'success',
      // A function template lets us serve the real dataset verbatim.
      jsonTemplate: () => readJson('employees.json'),
    },
    {
      name: 'listTransactions',
      mockRoute: '/api/transactions',
      method: 'GET',
      testScope: 'success',
      jsonTemplate: () => readJson('transactions.json'),
    },
  ],
})

const app = mockApi.createServer()

const port = Number(process.env.PORT) || 3001
app.listen(port, () => {
  console.log(`Mock API running on http://localhost:${port}`)
  console.log('  GET /api/employees')
  console.log('  GET /api/transactions')
})
