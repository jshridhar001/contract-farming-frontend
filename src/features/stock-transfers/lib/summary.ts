import type { NamedRecord } from '@/features/seed-contracts/api/types'
import {
  isCancelledTransfer,
  transferBags,
  type StockTransfer,
  type StockTransferLine,
} from '../api/types'
import type { TransferDimension } from '../schemas'

export type TransferLineRow = StockTransferLine & {
  cancelledAt: string | null
  transfer: StockTransfer
}

export const toTransferLines = (transfers: ReadonlyArray<StockTransfer>): TransferLineRow[] =>
  transfers.flatMap((transfer) =>
    transfer.lines.map((line) => ({ ...line, cancelledAt: transfer.cancelledAt, transfer })),
  )

/** A recorded transfer moves bags immediately. Cancelled transfers stay listed and do not count. */
export const countedTransfers = (transfers: ReadonlyArray<StockTransfer>) =>
  transfers.filter((transfer) => !isCancelledTransfer(transfer))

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

type CountedTransfer = {
  transfer: StockTransfer
  bags: number
}

/** Matching bags rolled up per transfer, so farmer and station groups count each transfer once. */
const countedFromLines = (lines: ReadonlyArray<TransferLineRow>): CountedTransfer[] => {
  const rows = new Map<string, CountedTransfer>()
  for (const line of lines) {
    const current = rows.get(line.transfer.id)
    if (current) current.bags += line.bags
    else rows.set(line.transfer.id, { transfer: line.transfer, bags: line.bags })
  }
  return [...rows.values()]
}

const sortBreakdown = (rows: TransferBreakdownRow[]) =>
  rows.sort((a, b) => b.bags - a.bags || a.name.localeCompare(b.name, undefined, { numeric: true }))

export function headlineOf(
  transfers: ReadonlyArray<StockTransfer>,
  lines: ReadonlyArray<TransferLineRow> = toTransferLines(countedTransfers(transfers)),
) {
  const counted = countedFromLines(lines)
  return {
    transfers: counted.length,
    bags: counted.reduce((total, row) => total + row.bags, 0),
    cancelled: transfers.filter((transfer) => isCancelledTransfer(transfer)).length,
    farmersSending: new Set(counted.map((row) => row.transfer.fromFarmer.id)).size,
    farmersReceiving: new Set(counted.map((row) => row.transfer.toFarmer.id)).size,
  }
}

export function byFromFarmer(lines: ReadonlyArray<TransferLineRow>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const { transfer, bags } of countedFromLines(lines)) {
    addBreakdown(
      rows,
      transfer.fromFarmer.id,
      transfer.fromFarmer.name,
      bags,
      `${transfer.fromFarmer.accountNumber} · ${transfer.fromFarmer.station.name}`,
    )
  }
  return sortBreakdown([...rows.values()])
}

export function byVariety(lines: ReadonlyArray<TransferLineRow>): TransferBreakdownRow[] {
  const bags = new Map<string, { name: string; bags: number }>()
  const transferIds = new Map<string, Set<string>>()
  for (const line of lines) {
    const key = line.variety.id
    const current = bags.get(key)
    if (current) current.bags += line.bags
    else bags.set(key, { name: line.variety.name, bags: line.bags })
    const ids = transferIds.get(key) ?? new Set<string>()
    ids.add(line.transfer.id)
    transferIds.set(key, ids)
  }
  return sortBreakdown(
    [...bags.entries()].map(([id, row]) => ({
      id,
      name: row.name,
      transfers: transferIds.get(id)?.size ?? 0,
      bags: row.bags,
    })),
  )
}

export function byToFarmer(lines: ReadonlyArray<TransferLineRow>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const { transfer, bags } of countedFromLines(lines)) {
    addBreakdown(
      rows,
      transfer.toFarmer.id,
      transfer.toFarmer.name,
      bags,
      `${transfer.toFarmer.accountNumber} · ${transfer.toFarmer.station.name}`,
    )
  }
  return sortBreakdown([...rows.values()])
}

export function byStation(lines: ReadonlyArray<TransferLineRow>): TransferBreakdownRow[] {
  const rows = new Map<string, TransferBreakdownRow>()
  for (const { transfer, bags } of countedFromLines(lines)) {
    addBreakdown(rows, transfer.fromFarmer.station.id, transfer.fromFarmer.station.name, bags)
  }
  return sortBreakdown([...rows.values()])
}

export function groupTransfers(
  lines: ReadonlyArray<TransferLineRow>,
  dimension: TransferDimension,
): TransferBreakdownRow[] {
  if (dimension === 'fromFarmer') return byFromFarmer(lines)
  if (dimension === 'toFarmer') return byToFarmer(lines)
  if (dimension === 'variety') return byVariety(lines)
  return byStation(lines)
}

/** Counted lines this farmer sent, newest transfer first. Cancelled transfers are left out. */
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
