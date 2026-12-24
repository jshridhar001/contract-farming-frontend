import {
  matchesRecord,
  type FilterableRecord,
  type SummaryFilters,
} from '@/features/seed-contracts/lib/filters'
import type { StockTransfer } from '../api/types'
import { countedTransfers, toTransferLines, type TransferLineRow } from './summary'

/** Flattened counted lines, shaped so the shared summary filter bar can list stations, varieties and sizes. */
export function filterableTransferLines(
  transfers: ReadonlyArray<StockTransfer>,
): FilterableRecord[] {
  return toTransferLines(countedTransfers(transfers)).map((line) => ({
    farmer: line.transfer.fromFarmer,
    variety: line.variety,
    seedSize: line.seedSize,
  }))
}

/** Counted lines that match station, variety, size and transfer-date filters. */
export function applyTransferFilters(
  transfers: ReadonlyArray<StockTransfer>,
  filters: SummaryFilters,
): TransferLineRow[] {
  const { from, to } = filters
  return toTransferLines(countedTransfers(transfers)).filter((line) => {
    const { transferDate } = line.transfer
    return (
      matchesRecord(
        {
          farmer: line.transfer.fromFarmer,
          variety: line.variety,
          seedSize: line.seedSize,
        },
        filters,
      ) &&
      (from === '' || transferDate >= from) &&
      (to === '' || transferDate <= to)
    )
  })
}

/** Transfers rebuilt from the matching lines, so sheets and totals follow the same filters. */
export function transfersFromLines(lines: ReadonlyArray<TransferLineRow>): StockTransfer[] {
  const byId = new Map<string, StockTransfer>()
  for (const line of lines) {
    const current = byId.get(line.transfer.id)
    const stockLine = {
      id: line.id,
      variety: line.variety,
      seedSize: line.seedSize,
      generation: line.generation,
      bags: line.bags,
    }
    if (current) current.lines.push(stockLine)
    else byId.set(line.transfer.id, { ...line.transfer, lines: [stockLine] })
  }
  return [...byId.values()]
}
