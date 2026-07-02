# Dynamic Filters — a reusable, type-safe filtering system for data tables

A configuration-driven filter builder that plugs into **any** data table. Describe a
table as a list of field definitions and the system derives everything else —
which operators are offered, which input is rendered, how records are matched.
No field name is ever hard-coded inside the library, so the same components power
completely different schemas without modification.

The demo ships two structurally unrelated tables driven by the same engine:

| Table            | Field types exercised                                                        |
| ---------------- | ---------------------------------------------------------------------------- |
| **Employees**    | text, select, currency range, multi-select (skills array), boolean, number, dates, **nested** `address.city` |
| **Transactions** | text, select, currency range, boolean (refund flag), dates, **nested** `merchant.name`, tag arrays |

Switching tables only swaps the config — the `FilterPanel`, engine and `DataTable` are untouched.

---

## Tech stack

- **React 18** + **TypeScript** (strict, `verbatimModuleSyntax`)
- **Vite** (build/dev)
- **Material UI v9** + **MUI X Date Pickers** (calendar UI)
- **lucide-react** (icons)
- **mock-json-api** (local mock API server)
- **date-fns** (date parsing/comparison)

---

## Getting started

```bash
npm install
npm run dev             # runs the app on http://localhost:5173 (bundled JSON, no server needed)
```

### Running against the mock API (optional)

By default the app reads the JSON bundled with it, so `npm run dev` needs no
backend and logs no proxy errors. To exercise the **mock-json-api** server instead,
run these in two terminals:

```bash
npm run mock            # terminal 1 → mock-json-api on http://localhost:3001
npm run dev:mock        # terminal 2 → app with VITE_USE_MOCK_API=true (fetches /api/*)
```

Vite proxies `/api/*` to the mock server; if it's offline the client still falls
back to the bundled JSON, so the app never breaks.

```bash
# other scripts
npm run build           # type-check (tsc -b) + production build
npm run lint            # oxlint
npm run generate:data   # regenerate the sample datasets (deterministic)
```

### Deploying (Vercel / Netlify)

It is a static SPA. Build command `npm run build`, output directory `dist`.
Because the data layer falls back to the JSON bundled with the app, **the deployed
demo is fully functional without any backend** — the mock API is a local-dev nicety.

---

## Architecture

The code is organised in layers, from pure logic (no React) outward to UI and then
to the concrete demo. Dependencies only ever point **inward**.

```
src/
├─ filter-system/            ← the reusable library (schema-agnostic)
│  ├─ types.ts               ← FieldConfig / FilterCondition / FieldTypeDefinition
│  ├─ fieldTypes/            ← one module per type: operators + matcher + validator
│  │  ├─ text.ts number.ts date.ts currency.ts select.ts multiSelect.ts boolean.ts
│  │  └─ registry.ts         ← the single extension point (register/lookup)
│  ├─ engine/
│  │  ├─ getValueByPath.ts   ← dot-notation resolver (nested objects)
│  │  └─ applyFilters.ts     ← AND-across-fields / OR-within-field algorithm
│  ├─ hooks/
│  │  ├─ useFilters.ts       ← filter state, validation, persistence
│  │  └─ useDebouncedValue.ts
│  ├─ components/            ← FilterPanel, ConditionRow, Field/Operator selects, inputs/
│  ├─ utils/                 ← coercion, date, formatting, id
│  └─ index.ts               ← public API barrel
│
├─ components/DataTable/     ← generic sortable table (nested/array/formatted cells)
├─ api/                      ← data-access layer (mock API + bundled fallback)
├─ features/                 ← the concrete demo: employees + transactions
│  ├─ DatasetView.tsx        ← wires filters + table + export for ANY dataset
│  ├─ employees/  transactions/   ← types, filter config, columns per table
├─ lib/                      ← app-level helpers (export, formatDate, deriveOptions)
└─ data/                     ← employees.json (56), transactions.json (40)
```

### Design decisions

- **Field-type registry (open/closed).** All per-type behaviour lives behind one
  interface, `FieldTypeDefinition` (operators, `emptyValue`, `validate`, `matches`).
  Adding a field type is purely additive — no `switch` in the engine grows.
- **Logic/UI separation.** The registry and engine contain **zero React**, so they
  are trivially testable and tree-shakeable. Inputs live separately in the components
  layer; `FilterValueInput` is the only place UI branches on type.
- **State via a controller interface.** `useFilters` returns a `FilterController`.
  The panel depends on that interface, not the hook, so filter state could be sourced
  differently (URL sync, server) without touching the UI.
- **Real-time, debounced application.** Filters apply live (no "Apply" button); text
  edits stay instant while the actual re-filter is debounced (250 ms) so the table
  isn't recomputed on every keystroke. Incomplete/invalid conditions are simply
  ignored until valid, so the table never breaks mid-edit.

### Filtering semantics

Conditions on the **same field are OR-ed**; different fields are **AND-ed**:

```
(department is Sales OR department is Design) AND (salary ≥ 80,000)
```

Text matching is case-insensitive, dates compare at day granularity, arrays use set
membership (`skills` contains any / all), and dot-notation keys resolve nested values.
Predicates are compiled **once per filter run**, not per row.

---

## Reusing the filter system

Integrating a new table is three steps and touches no library code.

**1. Describe the fields** (this is the entire integration surface):

```ts
import type { FieldConfig } from '@/filter-system'

export const productFields: FieldConfig[] = [
  { key: 'title', label: 'Title', type: 'text' },
  { key: 'price', label: 'Price', type: 'currency', currency: 'USD' },
  { key: 'inStock', label: 'Availability', type: 'boolean', trueLabel: 'In stock', falseLabel: 'Out' },
  { key: 'category', label: 'Category', type: 'select', options: [{ label: 'Books', value: 'books' }] },
  { key: 'supplier.country', label: 'Country', type: 'select', options: [/* ... */] }, // nested via dot notation
]
```

**2. Drive state and render the panel:**

```tsx
import { useFilters, FilterPanel, applyFilters, useDebouncedValue } from '@/filter-system'

function Products({ rows }: { rows: Product[] }) {
  const filters = useFilters({ fields: productFields, storageKey: 'filters:products' })
  const applied = useDebouncedValue(filters.validConditions, 250)
  const visible = useMemo(() => applyFilters(rows, applied, productFields), [rows, applied])

  return (
    <>
      <FilterPanel fields={productFields} controller={filters} />
      <DataTable columns={productColumns} rows={visible} getRowId={(r) => r.id} />
    </>
  )
}
```

That's it — the same panel/engine now filter products. See
[src/features/DatasetView.tsx](src/features/DatasetView.tsx) for the exact pattern
the demo uses for both tables.

### Extending: adding a new field type

Implement `FieldTypeDefinition`, register it, and add one input case:

```ts
import { registerFieldType } from '@/filter-system'

registerFieldType({
  type: 'rating',
  operators: [{ id: 'atLeast', label: 'At least' }],
  defaultOperator: 'atLeast',
  emptyValue: () => null,
  validate: (v) => (v == null ? 'Pick a rating' : null),
  matches: (recordValue, _op, v) => Number(recordValue) >= Number(v),
})
```

No engine, hook or existing-type code changes.

---

## Supported types & operators

| Type          | Operators                                                | Input                                |
| ------------- | -------------------------------------------------------- | ------------------------------------ |
| Text          | Contains, Equals, Starts/Ends with, Does not contain     | Text field                           |
| Number        | =, ≠, >, ≥, <, ≤, Between                                 | Numeric field / min–max range        |
| Currency      | Between (open-ended min/max)                             | Two amount fields w/ currency symbol |
| Date          | Between, Before, After, In the last 7 / 30 / 90 days      | Calendar date picker(s)              |
| Single select | Is, Is not                                               | Dropdown                             |
| Multi-select  | Is any of, Is none of, Contains all of                  | Searchable checklist (Autocomplete)  |
| Boolean       | Is                                                       | Toggle switch                        |

Operators beyond the base spec (`≠`, Before/After, relative dates, Contains all) are
included as advanced-operator bonuses.

---

## Bonus features

- **Filter persistence** — conditions are saved to `localStorage` per table and restored on reload.
- **Export** — download the *filtered* rows as **CSV** or **JSON**.
- **Advanced operators** — number `≠`, date `Before`/`After`/relative windows, multi-select `Contains all`.
- **Debounced filtering**, **active-filter chips**, **keyboard-accessible sortable headers**, `aria-label`s throughout.

---

## Verifying correctness

The pure engine and every input were exercised against the real code:

- **Engine** — 21 assertions compare `applyFilters` output to a naive reference filter
  across every operator, nested paths, AND/OR combinations and the incomplete-condition
  guard, run over the actual 56-record dataset.
- **Inputs** — all seven input components (incl. the date-picker and autocomplete
  integrations) server-render without error.

`npm run build` (type-check + bundle) and `npm run lint` both pass clean.
