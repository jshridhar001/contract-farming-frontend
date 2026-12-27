import type { NamedRecord, SeedContract } from '../api/types'

/** What the station, variety and size filters look at. Variety is null on unplanted fields. */
export type FilterableRecord = {
  farmer: Pick<SeedContract['farmer'], 'station'>
  variety: NamedRecord | null
  seedSize: NamedRecord | null
}

export const ALL = 'all'
export const WITHOUT_SIZE = 'none'

export type SummaryFilters = {
  stationId: string
  varietyId: string
  seedSizeId: string
  /** `YYYY-MM-DD`, or empty for no limit. */
  from: string
  to: string
}

export const EMPTY_FILTERS: SummaryFilters = {
  stationId: ALL,
  varietyId: ALL,
  seedSizeId: ALL,
  from: '',
  to: '',
}

export function hasFilters(filters: SummaryFilters) {
  return (Object.keys(EMPTY_FILTERS) as Array<keyof SummaryFilters>).some(
    (key) => filters[key] !== EMPTY_FILTERS[key],
  )
}

export const matchesRecord = (
  { farmer, variety, seedSize }: FilterableRecord,
  { stationId, varietyId, seedSizeId }: SummaryFilters,
) =>
  (stationId === ALL || farmer.station.id === stationId) &&
  (varietyId === ALL || variety?.id === varietyId) &&
  (seedSizeId === ALL || (seedSize?.id ?? WITHOUT_SIZE) === seedSizeId)

export function summaryFilterLines(
  filters: SummaryFilters,
  records: ReadonlyArray<FilterableRecord>,
  dateLabel: string,
) {
  const lines: string[] = []
  if (filters.stationId !== ALL) {
    const station = records.find((record) => record.farmer.station.id === filters.stationId)
    lines.push(`Station: ${station?.farmer.station.name ?? filters.stationId}`)
  }
  if (filters.varietyId !== ALL) {
    const variety = records.find((record) => record.variety?.id === filters.varietyId)
    lines.push(`Variety: ${variety?.variety?.name ?? filters.varietyId}`)
  }
  if (filters.seedSizeId === WITHOUT_SIZE) lines.push('Seed size: No seed size')
  else if (filters.seedSizeId !== ALL) {
    const size = records.find((record) => record.seedSize?.id === filters.seedSizeId)?.seedSize
    lines.push(`Seed size: ${size?.name ?? filters.seedSizeId}`)
  }
  if (filters.from) lines.push(`${dateLabel} from: ${filters.from}`)
  if (filters.to) lines.push(`${dateLabel} to: ${filters.to}`)
  return lines
}

export function applyFilters(contracts: ReadonlyArray<SeedContract>, filters: SummaryFilters) {
  const { from, to } = filters
  return contracts.filter(
    (contract) =>
      matchesRecord(contract, filters) &&
      (from === '' || contract.contractDate >= from) &&
      (to === '' || contract.contractDate <= to),
  )
}

/** Unique records as select options, sorted by name. */
export function optionsOf(records: ReadonlyArray<NamedRecord>) {
  const byId = new Map(records.map((record) => [record.id, record.name]))
  return [...byId]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }))
}
