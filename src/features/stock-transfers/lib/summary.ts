import type { NamedRecord } from '@/features/seed-contracts/api/types'
import {
  transferBags,
  type StockTransfer,
  type StockTransferLine,
  type StockTransferStatus,
} from '../api/types'
import type { TransferDimension } from '../schemas'

export const TRANSFER_STATUS_LABELS: Record<StockTransferStatus, string> = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  RECEIVED: 'Received',
  CANCELLED: 'Cancelled',
  NULL: 'Null',
}

export const isExcludedTransfer = (status: StockTransferStatus) =>
  status === 'NULL' || status === 'CANCELLED'

export type TransferLineRow = StockTransferLine & {
  status: StockTransferStatus
  transfer: StockTransfer
}

export const toTransferLines = (transfers: ReadonlyArray<StockTransfer>): TransferLineRow[] =>
  transfers.flatMap((transfer) =>
    transfer.lines.map((line) => ({ ...line, status: transfer.status, transfer })),
  )

/** Null and cancelled transfers are recorded, but they do not move bags. */
export const countedTransfers = (transfers: ReadonlyArray<StockTransfer>) =>
  transfers.filter((transfer) => !isExcludedTransfer(transfer.status))

export function countedTransferBags(transfers: ReadonlyArray<StockTransfer>) {
  return countedTransfers(transfers).reduce((total, transfer) => total + transferBags(transfer), 0)
}

export type TransferBreakdownRow = {
  id: string
  name: string
  hint?: string
  transfers: number
  bags: number
}

const addBreakdown = (
  rows: Map<string, TransferBreakdownRow>,
  id: string,
  name: string,
  bags: number,
  hint?: string,
) => {
  const current = rows.get(id)
  if (current) {
    current.transfers += 1
    current.bags += bags
    return
  }
  rows.set(id, { id, name, hint, transfers: 1, bags })
}

export function headlineOf(transfers: ReadonlyArray<StockTransfer>) {
  const counted = countedTransfers(transfers)
  return {
    transfers: counted.length,
    bags: countedTransferBags(transfers),
    pending: counted.filter((transfer) => transfer.status === 'PENDING').length,
    received: counted.filter((transfer) => transfer.status === 'RECEIVED').length,
    active: counted.filter((transfer) => transfer.status === 'ACTIVE').length,
    nulled: transfers.filter((transfer) => isExcludedTransfer(transfer.status)).length,
    farmersSending: new Set(counted.map((transfer) => transfer.fromFarmer.id)).size,
    farmersReceiving: new Set(counted.map((transfer) => transfer.toFarmer.id)).size,
  }
}

export function byFromFarmer(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const transfer of countedTransfers(transfers)) {
    addBreakdown(
      rows,
      transfer.fromFarmer.id,
      transfer.fromFarmer.name,
      transferBags(transfer),
      `${transfer.fromFarmer.accountNumber} · ${transfer.fromFarmer.station.name}`,
    )
  }
  return [...rows.values()].sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name))
}

const byLineField = (
  transfers: ReadonlyArray<StockTransfer>,
  field: 'variety' | 'seedSize',
): TransferBreakdownRow[] => {
  const bags = new Map<string, { name: string; bags: number }>()
  const transferIds = new Map<string, Set<string>>()
  for (const line of toTransferLines(countedTransfers(transfers))) {
    const record = line[field]
    const key = record.name
    const current = bags.get(key)
    if (current) current.bags += line.bags
    else bags.set(key, { name: record.name, bags: line.bags })
    const ids = transferIds.get(key) ?? new Set<string>()
    ids.add(line.transfer.id)
    transferIds.set(key, ids)
  }
  return [...bags.entries()]
    .map(([id, row]) => ({
      id,
      name: row.name,
      transfers: transferIds.get(id)?.size ?? 0,
      bags: row.bags,
    }))
    .sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name, undefined, { numeric: true }))
}

export function byVariety(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  return byLineField(transfers, 'variety')
}

export function bySeedSize(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  return byLineField(transfers, 'seedSize')
}

export function byToFarmer(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const transfer of countedTransfers(transfers)) {
    addBreakdown(
      rows,
      transfer.toFarmer.id,
      transfer.toFarmer.name,
      transferBags(transfer),
      `${transfer.toFarmer.accountNumber} · ${transfer.toFarmer.station.name}`,
    )
  }
  return [...rows.values()].sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name))
}

export function byDestination(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const transfer of countedTransfers(transfers)) {
    addBreakdown(rows, transfer.toLocation, transfer.toLocation, transferBags(transfer))
  }
  return [...rows.values()].sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name))
}

export function byStation(transfers: ReadonlyArray<StockTransfer>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const transfer of countedTransfers(transfers)) {
    addBreakdown(
      rows,
      transfer.fromFarmer.station.name,
      transfer.fromFarmer.station.name,
      transferBags(transfer),
    )
  }
  return [...rows.values()].sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name))
}

export function groupTransfers(
  transfers: ReadonlyArray<StockTransfer>,
  dimension: TransferDimension,
): TransferBreakdownRow[] {
  if (dimension === 'fromFarmer') return byFromFarmer(transfers)
  if (dimension === 'toFarmer') return byToFarmer(transfers)
  if (dimension === 'variety') return byVariety(transfers)
  if (dimension === 'seedSize') return bySeedSize(transfers)
  if (dimension === 'destination') return byDestination(transfers)
  return byStation(transfers)
}

/** Counted lines this farmer sent, newest transfer first. Null and cancelled transfers are left out. */
export function linesSentByFarmer(
  transfers: ReadonlyArray<StockTransfer>,
  farmerId: string,
): TransferLineRow[] {
  return toTransferLines(countedTransfers(transfers))
    .filter((line) => line.transfer.fromFarmer.id === farmerId)
    .sort(
      (left, right) =>
        right.transfer.transferDate.localeCompare(left.transfer.transferDate) ||
        right.transfer.id.localeCompare(left.transfer.id),
    )
}

export type FarmerTransferGroup = {
  transfer: StockTransfer
  lines: TransferLineRow[]
}

/** The same lines, kept together under the transfer that carried them. */
export function transfersSentByFarmer(
  transfers: ReadonlyArray<StockTransfer>,
  farmerId: string,
): FarmerTransferGroup[] {
  const groups: FarmerTransferGroup[] = []
  for (const line of linesSentByFarmer(transfers, farmerId)) {
    const current = groups.at(-1)
    if (current?.transfer.id === line.transfer.id) current.lines.push(line)
    else groups.push({ transfer: line.transfer, lines: [line] })
  }
  return groups
}

const compareRecords = (left: NamedRecord, right: NamedRecord) =>
  left.name.localeCompare(right.name, undefined, { numeric: true })

export type SentStockMatrix = {
  sizes: NamedRecord[]
  rows: Array<{
    variety: NamedRecord
    cells: Array<number | null>
    total: number
  }>
  sizeTotals: number[]
  total: number
}

/** Bags with varieties down the side and seed sizes along the top. */
export function sentStockMatrix(lines: ReadonlyArray<StockTransferLine>): SentStockMatrix {
  const varieties = new Map<string, NamedRecord>()
  const sizes = new Map<string, NamedRecord>()
  const bags = new Map<string, number>()

  for (const line of lines) {
    varieties.set(line.variety.name, line.variety)
    sizes.set(line.seedSize.name, line.seedSize)
    const key = `${line.variety.name}:${line.seedSize.name}`
    bags.set(key, (bags.get(key) ?? 0) + line.bags)
  }

  const sizeList = [...sizes.values()].sort(compareRecords)
  const rows = [...varieties.values()].sort(compareRecords).map((variety) => {
    const cells = sizeList.map((size) => bags.get(`${variety.name}:${size.name}`) ?? null)
    return {
      variety,
      cells,
      total: cells.reduce<number>((sum, cell) => sum + (cell ?? 0), 0),
    }
  })

  return {
    sizes: sizeList,
    rows,
    sizeTotals: sizeList.map((_, index) =>
      rows.reduce<number>((sum, row) => sum + (row.cells[index] ?? 0), 0),
    ),
    total: rows.reduce<number>((sum, row) => sum + row.total, 0),
  }
}
