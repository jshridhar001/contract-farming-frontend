export type CsvValue = string | number | null | undefined

function toCsvCell(value: CsvValue) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number') return String(Math.round(value * 100) / 100)
  // A leading quote stops spreadsheets from running text as a formula.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(rows: ReadonlyArray<ReadonlyArray<CsvValue>>) {
  return rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, rows: ReadonlyArray<ReadonlyArray<CsvValue>>) {
  // The byte order mark makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF', toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
