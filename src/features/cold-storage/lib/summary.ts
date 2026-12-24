import { ALL } from '@/features/seed-contracts/lib/filters'
import type { FacilityStock, NamedRecord, StockKey } from '../api/types'

export type StockFilters = { varietyId: string; seedSizeId: string; generationId: string }

export const EMPTY_STOCK_FILTERS: StockFilters = {
  varietyId: ALL,
  seedSizeId: ALL,
  generationId: ALL,
}

export const hasStockFilters = ({ varietyId, seedSizeId, generationId }: StockFilters) =>
  varietyId !== ALL || seedSizeId !== ALL || generationId !== ALL

export const filterStocks = (
  stocks: ReadonlyArray<FacilityStock>,
  { varietyId, seedSizeId, generationId }: StockFilters,
) =>
  stocks.filter(
    (stock) =>
      (varietyId === ALL || stock.variety.id === varietyId) &&
      (seedSizeId === ALL || stock.seedSize.id === seedSizeId) &&
      (generationId === ALL || stock.generation.id === generationId),
  )

export type StockTotals = { initial: number; removed: number; current: number }

/** Which of the bag counts the overview shows. */
export type StockMeasure = keyof StockTotals

export const STOCK_MEASURES: ReadonlyArray<{ value: StockMeasure; label: string }> = [
  { value: 'current', label: 'Current' },
  { value: 'initial', label: 'Initial' },
  { value: 'removed', label: 'Outgoing' },
]

export const totalsOf = (stocks: ReadonlyArray<FacilityStock>): StockTotals =>
  stocks.reduce(
    (sum, stock) => ({
      initial: sum.initial + stock.initialBags,
      removed: sum.removed + stock.removedBags,
      current: sum.current + stock.currentBags,
    }),
    { initial: 0, removed: 0, current: 0 },
  )

/** Rounded down, so 100% only ever means all of it. */
export const percentOf = (part: number, whole: number) =>
  whole > 0 ? Math.floor((part / whole) * 100) : 0

export const compareNames = (a: NamedRecord, b: NamedRecord) =>
  a.name.localeCompare(b.name, undefined, { numeric: true })

export type StockGroup = {
  record: NamedRecord
  stocks: FacilityStock[]
  totals: StockTotals
}

/** One group per facility, variety and so on, by name. */
export function groupStocks(
  stocks: ReadonlyArray<FacilityStock>,
  key: keyof StockKey,
): StockGroup[] {
  const byId = new Map<string, { record: NamedRecord; stocks: FacilityStock[] }>()
  for (const stock of stocks) {
    const record = stock[key]
    const group = byId.get(record.id)
    if (group) group.stocks.push(stock)
    else byId.set(record.id, { record, stocks: [stock] })
  }
  return [...byId.values()]
    .map((group) => ({ ...group, totals: totalsOf(group.stocks) }))
    .sort((a, b) => compareNames(a.record, b.record))
}

/** "Santana 40-52 · G2" */
export const stockLabel = ({ variety, seedSize, generation }: Omit<StockKey, 'facility'>) =>
  `${variety.name} ${seedSize.name} · ${generation.name}`
