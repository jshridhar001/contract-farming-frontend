import type { SeedContract } from '../api/types'
import type { SummaryDimension } from '../schemas'

export type SummaryTotals = {
  /** Unique farmers, so totals are not the sum of the rows above them. */
  farmers: number
  contracts: number
  acres: number
  bags: number
}

export type SummaryGroup = {
  id: string
  label: string
  hint?: string
  contracts: SeedContract[]
  totals: SummaryTotals
  children: SummaryGroup[]
}

export type SummarySort = { key: 'label' | keyof SummaryTotals; direction: 'asc' | 'desc' }

/** Acres and bags are totalled separately; bags are never converted to acres. */
export function summarise(contracts: ReadonlyArray<SeedContract>): SummaryTotals {
  let acres = 0
  let bags = 0
  for (const contract of contracts) {
    if (contract.unit === 'ACRES') acres += contract.contracted
    else bags += contract.contracted
  }
  return {
    farmers: new Set(contracts.map((contract) => contract.farmer.id)).size,
    contracts: contracts.length,
    // Adding decimals leaves binary noise (0.1 + 0.2), which would show in the CSV.
    acres: Math.round(acres * 100) / 100,
    bags,
  }
}

function groupKeyOf(contract: SeedContract, dimension: SummaryDimension) {
  if (dimension === 'variety') return { id: contract.variety.id, label: contract.variety.name }
  const { farmer } = contract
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
  [dimension, ...rest]: ReadonlyArray<SummaryDimension>,
  sort: SummarySort,
): SummaryGroup[] {
  if (!dimension) return []

  const groups = new Map<
    string,
    { id: string; label: string; hint?: string; contracts: SeedContract[] }
  >()
  for (const contract of contracts) {
    const key = groupKeyOf(contract, dimension)
    const group = groups.get(key.id)
    if (group) group.contracts.push(contract)
    else groups.set(key.id, { ...key, contracts: [contract] })
  }

  const factor = sort.direction === 'asc' ? 1 : -1
  return [...groups.values()]
    .map((group) => ({
      ...group,
      totals: summarise(group.contracts),
      children: groupContracts(group.contracts, rest, sort),
    }))
    .sort((a, b) => {
      const byLabel = a.label.localeCompare(b.label)
      if (sort.key === 'label') return factor * byLabel
      return factor * (a.totals[sort.key] - b.totals[sort.key]) || byLabel
    })
}
