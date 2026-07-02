/**
 * Small, dependency-free exporters for the currently filtered rows.
 * Kept generic (row shape + column accessors) so it works for any dataset.
 */

export interface ExportColumn<T> {
  key: string
  header: string
  value: (row: T) => unknown
}

/** Render one cell value as a flat string suitable for CSV/JSON display. */
function cellToString(value: unknown): string {
  if (value == null) return ''
  if (Array.isArray(value)) return value.join('; ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

/** Escape a value per RFC 4180 (quote when it contains a comma/quote/newline). */
function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

/** Build a CSV document from rows and column accessors. */
export function toCSV<T>(rows: readonly T[], columns: ExportColumn<T>[]): string {
  const header = columns.map((column) => escapeCsv(column.header)).join(',')
  const body = rows.map((row) =>
    columns.map((column) => escapeCsv(cellToString(column.value(row)))).join(','),
  )
  return [header, ...body].join('\n')
}

/** Serialise the raw filtered records as pretty-printed JSON. */
export function toJSON<T>(rows: readonly T[]): string {
  return JSON.stringify(rows, null, 2)
}

/** Trigger a client-side file download for the given text content. */
export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
