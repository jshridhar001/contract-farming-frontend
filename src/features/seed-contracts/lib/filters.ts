import type { NamedRecord, SeedContract } from '../api/types'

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

export function applyFilters(contracts: ReadonlyArray<SeedContract>, filters: SummaryFilters) {
  const { stationId, varietyId, seedSizeId, from, to } = filters
  return contracts.filter(
    (contract) =>
      (stationId === ALL || contract.farmer.station.id === stationId) &&
      (varietyId === ALL || contract.variety.id === varietyId) &&
      (seedSizeId === ALL || (contract.seedSize?.id ?? WITHOUT_SIZE) === seedSizeId) &&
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
