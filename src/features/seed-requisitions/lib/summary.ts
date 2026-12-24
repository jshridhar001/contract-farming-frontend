import type { ContractUnit, SeedContract } from '@/features/seed-contracts/api/types'
import { applyFilters, type SummaryFilters } from '@/features/seed-contracts/lib/filters'
import { formatDecimal, formatNumber } from '@/lib/format'
import type { SeedRequisition } from '../api/types'
import type { OverviewDimension } from '../schemas'

export const MEASURES = [
  { key: 'contracted', label: 'Contracted' },
  { key: 'requested', label: 'Requested' },
  { key: 'remaining', label: 'Remaining' },
] as const
export type Measure = (typeof MEASURES)[number]['key']

export const UNITS = [
  { key: 'acres', label: 'Acres', format: formatDecimal },
  { key: 'bags', label: 'Bags', format: formatNumber },
] as const
export type UnitKey = (typeof UNITS)[number]['key']

export type Quantity = Record<Measure, number>

/** `null` when there is no contract in that unit, which is not the same as 0 remaining. */
export type SummaryTotals = Record<UnitKey, Quantity | null>

export const REMAINING_FILTERS = [
  { value: 'all', label: 'All rows' },
  { value: 'any', label: 'Acres or bags remaining' },
  { value: 'acres', label: 'Acres remaining' },
  { value: 'bags', label: 'Bags remaining' },
] as const satisfies ReadonlyArray<{ value: 'all' | 'any' | UnitKey; label: string }>
export type RemainingFilter = (typeof REMAINING_FILTERS)[number]['value']

/** Whether a row still has something to request in the chosen unit, or in either one. */
export function hasRemaining(totals: SummaryTotals, filter: RemainingFilter) {
  if (filter === 'all') return true
  const units = filter === 'any' ? UNITS.map(({ key }) => key) : [filter]
  return units.some((unit) => (totals[unit]?.remaining ?? 0) > 0)
}

/** Seed dispatch shows other measures in the same table, hence the parameter. */
export type UnitTotals<M extends string> = Record<UnitKey, Record<M, number> | null>

export type SummaryRow<M extends string> = {
  id: string
  label: string
  hint?: string
  totals: UnitTotals<M>
}

export type SummaryGroup = SummaryRow<Measure> & { contracts: SeedContract[] }

export type SummarySort<M extends string = Measure> = {
  key: 'label' | `${UnitKey}.${M}`
  direction: 'asc' | 'desc'
}

// Adding decimals leaves binary noise (0.1 + 0.2), which would show in the CSV.
const round = (value: number) => Math.round(value * 100) / 100

export const hasDates = ({ from, to }: SummaryFilters) => from !== '' || to !== ''

/**
 * Station, variety and size narrow the contracts. The dates are requisition dates and change
 * only `requested`; `contracted` and `remaining` always describe the contract as it is today.
 */
export function filterContracts(
  contracts: ReadonlyArray<SeedContract>,
  requisitions: ReadonlyArray<SeedRequisition>,
  filters: SummaryFilters,
): SeedContract[] {
  // `applyFilters` compares dates with the contract date, so they are left out here.
  const matching = applyFilters(contracts, { ...filters, from: '', to: '' })
  if (!hasDates(filters)) return matching

  const { from, to } = filters
  // Acre and bag contracts live in separate tables, so the unit is part of the key.
  const keyOf = (unit: ContractUnit, contractId: string) => `${unit}:${contractId}`
  const requested = new Map<string, number>()
  for (const requisition of requisitions) {
    const { unit, contractId, status, requisitionDate } = requisition
    if (status === 'REJECTED') continue
    if ((from && requisitionDate < from) || (to && requisitionDate > to)) continue
    const key = keyOf(unit, contractId)
    requested.set(key, (requested.get(key) ?? 0) + requisition.requested)
  }
  return matching.map((contract) => ({
    ...contract,
    requested: requested.get(keyOf(contract.unit, contract.id)) ?? 0,
  }))
}

function quantityIn(contracts: ReadonlyArray<SeedContract>, unit: ContractUnit): Quantity | null {
  const inUnit = contracts.filter((contract) => contract.unit === unit)
  if (inUnit.length === 0) return null
  const sum = (measure: Measure) =>
    round(inUnit.reduce((total, contract) => total + contract[measure], 0))
  return {
    contracted: sum('contracted'),
    requested: sum('requested'),
    remaining: sum('remaining'),
  }
}

/** Acres and bags are totalled separately; bags are never converted to acres. */
export const summarise = (contracts: ReadonlyArray<SeedContract>): SummaryTotals => ({
  acres: quantityIn(contracts, 'ACRES'),
  bags: quantityIn(contracts, 'BAGS'),
})

function groupKeyOf({ farmer, variety }: SeedContract, dimension: OverviewDimension) {
  if (dimension === 'variety') return { id: variety.id, label: variety.name }
  if (dimension === 'station') return { id: farmer.station.id, label: farmer.station.name }
  return {
    id: farmer.id,
    label: farmer.name,
    hint: `${farmer.accountNumber} · ${farmer.station.name}`,
  }
}

/** Groups by record id, so two farmers who share a name stay separate. */
export function groupContracts(
  contracts: ReadonlyArray<SeedContract>,
  dimension: OverviewDimension,
): SummaryGroup[] {
  const groups = new Map<string, Omit<SummaryGroup, 'totals'>>()
  for (const contract of contracts) {
    const key = groupKeyOf(contract, dimension)
    const group = groups.get(key.id)
    if (group) group.contracts.push(contract)
    else groups.set(key.id, { ...key, contracts: [contract] })
  }
  return [...groups.values()].map((group) => ({ ...group, totals: summarise(group.contracts) }))
}

function sortValue<M extends string>({ totals }: SummaryRow<M>, key: string) {
  const [unit, measure] = key.split('.') as [UnitKey, M]
  return totals[unit]?.[measure] ?? null
}

/** Rows without a value for the sorted column stay last in both directions. */
export function sortGroups<M extends string, TGroup extends SummaryRow<M>>(
  groups: ReadonlyArray<TGroup>,
  { key, direction }: SummarySort<M>,
): TGroup[] {
  const factor = direction === 'asc' ? 1 : -1
  return [...groups].sort((a, b) => {
    const byLabel = a.label.localeCompare(b.label)
    if (key === 'label') return factor * byLabel
    const left = sortValue(a, key)
    const right = sortValue(b, key)
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null) || byLabel
    }
    return factor * (left - right) || byLabel
  })
}
