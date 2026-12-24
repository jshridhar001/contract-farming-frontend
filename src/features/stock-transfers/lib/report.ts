import type { NamedRecord } from '@/features/seed-contracts/api/types'
import type { StockTransfer } from '../api/types'
import type { TransferDimension } from '../schemas'
import { countedTransfers } from './summary'

export type ReportFilters = {
  fromFarmer: string
  toFarmer: string
  variety: string
  seedSize: string
  destination: string
  station: string
}

export const EMPTY_REPORT_FILTERS: ReportFilters = {
  fromFarmer: 'all',
  toFarmer: 'all',
  variety: 'all',
  seedSize: 'all',
  destination: 'all',
  station: 'all',
}

export type TransferReportRow = {
  id: string
  transfer: StockTransfer
  variety: NamedRecord
  generation: string
  bags: number
  sizeBags: Record<string, number>
  station: NamedRecord
}

const compareNames = (left: NamedRecord, right: NamedRecord) =>
  left.name.localeCompare(right.name, undefined, { numeric: true })

/** One row per transfer and variety. Bags of the same variety are summed across sizes. */
export function reportRowsOf(transfers: ReadonlyArray<StockTransfer>): TransferReportRow[] {
  const rows: TransferReportRow[] = []
  for (const transfer of countedTransfers(transfers)) {
    const byVariety = new Map<string, TransferReportRow>()
    for (const line of transfer.lines) {
      const current = byVariety.get(line.variety.name)
      if (current) {
        current.bags += line.bags
        current.sizeBags[line.seedSize.name] = (current.sizeBags[line.seedSize.name] ?? 0) + line.bags
        const generations = new Set(current.generation.split(', '))
        generations.add(line.generation.name)
        current.generation = [...generations].sort().join(', ')
        continue
      }
      byVariety.set(line.variety.name, {
        id: `${transfer.id}:${line.variety.name}`,
        transfer,
        variety: line.variety,
        generation: line.generation.name,
        bags: line.bags,
        sizeBags: { [line.seedSize.name]: line.bags },
        station: transfer.fromFarmer.station,
      })
    }
    rows.push(...[...byVariety.values()].sort((a, b) => compareNames(a.variety, b.variety)))
  }
  return rows.sort(
    (left, right) =>
      right.transfer.transferDate.localeCompare(left.transfer.transferDate) ||
      left.transfer.fromFarmer.name.localeCompare(right.transfer.fromFarmer.name) ||
      left.variety.name.localeCompare(right.variety.name),
  )
}

const matches = (row: TransferReportRow, filters: ReportFilters) => {
  if (filters.fromFarmer !== 'all' && row.transfer.fromFarmer.id !== filters.fromFarmer) return false
  if (filters.toFarmer !== 'all' && row.transfer.toFarmer.id !== filters.toFarmer) return false
  if (filters.variety !== 'all' && row.variety.name !== filters.variety) return false
  if (filters.seedSize !== 'all' && !(row.sizeBags[filters.seedSize] > 0)) return false
  if (filters.destination !== 'all' && row.transfer.toLocation !== filters.destination) return false
  if (filters.station !== 'all' && row.station.name !== filters.station) return false
  return true
}

export const filterReportRows = (
  rows: ReadonlyArray<TransferReportRow>,
  filters: ReportFilters,
) => rows.filter((row) => matches(row, filters))

export function sizesOf(rows: ReadonlyArray<TransferReportRow>): NamedRecord[] {
  const sizes = new Map<string, NamedRecord>()
  for (const row of rows) {
    for (const line of row.transfer.lines) {
      if (line.variety.name === row.variety.name) {
        sizes.set(line.seedSize.name, { id: line.seedSize.name, name: line.seedSize.name })
      }
    }
  }
  return [...sizes.values()].sort(compareNames)
}

export type ReportGroup = {
  id: string
  label: string
  rows: TransferReportRow[]
}

const groupKey = (row: TransferReportRow, dimension: TransferDimension): { id: string; label: string } => {
  if (dimension === 'fromFarmer') {
    return { id: row.transfer.fromFarmer.id, label: row.transfer.fromFarmer.name }
  }
  if (dimension === 'toFarmer') {
    return { id: row.transfer.toFarmer.id, label: row.transfer.toFarmer.name }
  }
  if (dimension === 'variety') return { id: row.variety.name, label: row.variety.name }
  if (dimension === 'destination') {
    return { id: row.transfer.toLocation, label: row.transfer.toLocation }
  }
  if (dimension === 'station') return { id: row.station.name, label: row.station.name }
  return { id: '', label: '' }
}

/** Seed-size grouping puts a row in every size that has bags on that variety. */
export function groupReportRows(
  rows: ReadonlyArray<TransferReportRow>,
  dimension: TransferDimension | 'none',
  sizes: ReadonlyArray<NamedRecord>,
): ReportGroup[] {
  if (dimension === 'none') return [{ id: 'all', label: '', rows: [...rows] }]

  const groups = new Map<string, ReportGroup>()
  const add = (id: string, label: string, row: TransferReportRow) => {
    const current = groups.get(id)
    if (current) current.rows.push(row)
    else groups.set(id, { id, label, rows: [row] })
  }

  if (dimension === 'seedSize') {
    for (const size of sizes) {
      for (const row of rows) {
        if (row.sizeBags[size.id]) add(size.id, size.name, row)
      }
    }
  } else {
    for (const row of rows) {
      const key = groupKey(row, dimension)
      add(key.id, key.label, row)
    }
  }

  return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }))
}

export type ReportFilterOptions = {
  fromFarmers: NamedRecord[]
  toFarmers: NamedRecord[]
  varieties: NamedRecord[]
  sizes: NamedRecord[]
  destinations: string[]
  stations: NamedRecord[]
}

const uniqueRecords = (items: NamedRecord[]) =>
  [...new Map(items.map((item) => [item.id, item])).values()].sort(compareNames)

const uniqueNames = (items: NamedRecord[]) =>
  [...new Map(items.map((item) => [item.name, { id: item.name, name: item.name }])).values()].sort(
    compareNames,
  )

export function reportFilterOptions(rows: ReadonlyArray<TransferReportRow>): ReportFilterOptions {
  return {
    fromFarmers: uniqueRecords(rows.map((row) => row.transfer.fromFarmer)),
    toFarmers: uniqueRecords(rows.map((row) => row.transfer.toFarmer)),
    varieties: uniqueNames(rows.map((row) => row.variety)),
    sizes: sizesOf(rows),
    destinations: [...new Set(rows.map((row) => row.transfer.toLocation))].sort((a, b) =>
      a.localeCompare(b),
    ),
    stations: uniqueNames(rows.map((row) => row.station)),
  }
}

export const reportBags = (rows: ReadonlyArray<TransferReportRow>) =>
  rows.reduce((total, row) => total + row.bags, 0)

export const sizeTotal = (rows: ReadonlyArray<TransferReportRow>, sizeId: string) =>
  rows.reduce((total, row) => total + (row.sizeBags[sizeId] ?? 0), 0)
