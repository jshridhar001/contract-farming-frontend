import type { ContractFarmer, NamedRecord } from '@/features/seed-contracts/api/types'
import {
  matchesRecord,
  type FilterableRecord,
  type SummaryFilters,
} from '@/features/seed-contracts/lib/filters'
import type { SeedDispatch } from '@/features/dispatch/api/types'
import { toLineRows } from '@/features/dispatch/lib/summary'
import type { VarietySeedSize } from '@/features/masters/api/types'
import { isCancelledTransfer, type StockTransfer } from '@/features/stock-transfers/api/types'
import type { FieldPlantation } from '../api/types'
import type { PlantationDimension, PlantationUnit } from '../search'

export type PlantingFarmer = {
  id: string
  name: string
  accountNumber: string
  family: NamedRecord
  station: NamedRecord
}

/** One farmer, variety and seed size: what the farmer holds after transfers, and what was planted. */
export type PlantingLine = {
  id: string
  farmer: PlantingFarmer
  variety: NamedRecord
  seedSize: NamedRecord
  dispatchedBags: number
  plantedBags: number
  /** Full-season planted bags. Remaining uses this when the date range hides some sowings. */
  seasonPlantedBags: number
  dispatchedAcres: number
  plantedAcres: number
  seasonPlantedAcres: number
}

export type PlantingMeasure = {
  dispatched: number
  planted: number
  remaining: number
  excess: number
}

export type FamilyFarmer = {
  id: string
  farmer: PlantingFarmer
  dispatched: number
  planted: number
}

/** One overview group. Remaining and excess come from the group totals, not from each farmer. */
export type FamilyHolding = {
  id: string
  label: string
  measure: PlantingMeasure
  farmers: FamilyFarmer[]
  lines: PlantingLine[]
}

export type SortDirection = 'asc' | 'desc'

export type GroupSortKey = 'label' | 'dispatched' | 'planted' | 'remaining' | 'excess'

export type GroupSort = {
  key: GroupSortKey
  direction: SortDirection
}

export type GapSortKey = 'family' | 'gap'

export type GapSort = {
  key: GapSortKey
  direction: SortDirection
}

export type FamilyGap = {
  holding: FamilyHolding
  gap: number
}

const round2 = (value: number) => Math.round(value * 100) / 100

/** Size names match with or without a trailing mm. */
const sizeKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/\s*mm$/, '')

const nameKey = (name: string) => name.trim().toLowerCase()

const lineId = (accountNumber: string, variety: string, seedSize: string) =>
  `${accountNumber}|${nameKey(variety)}|${sizeKey(seedSize)}`

const emptyLine = (
  farmer: PlantingFarmer,
  variety: NamedRecord,
  seedSize: NamedRecord,
): PlantingLine => ({
  id: lineId(farmer.accountNumber, variety.name, seedSize.name),
  farmer,
  variety,
  seedSize,
  dispatchedBags: 0,
  plantedBags: 0,
  seasonPlantedBags: 0,
  dispatchedAcres: 0,
  plantedAcres: 0,
  seasonPlantedAcres: 0,
})

function farmerFromPlantation(plantation: FieldPlantation): PlantingFarmer {
  const { farmer } = plantation.field
  return {
    id: farmer.id,
    name: farmer.name,
    accountNumber: farmer.accountNumber,
    family: farmer.family,
    station: farmer.station,
  }
}

function farmerFromTransfer(farmer: ContractFarmer): PlantingFarmer {
  return {
    id: farmer.id,
    name: farmer.name,
    accountNumber: farmer.accountNumber,
    family: farmer.family,
    station: farmer.station,
  }
}

function farmerFromDispatch(farmer: ContractFarmer): PlantingFarmer {
  return farmerFromTransfer(farmer)
}

function bagsPerAcreOf(
  sizes: ReadonlyArray<VarietySeedSize>,
  varietyId: string,
  seedSizeId: string,
) {
  const rate = sizes.find(
    (size) => size.varietyId === varietyId && size.seedSizeId === seedSizeId,
  )?.seedBagsPerAcre
  return rate && rate > 0 ? rate : null
}

function applyReceived(
  line: PlantingLine,
  bags: number,
  bagsPerAcre: number | null,
) {
  line.dispatchedBags += bags
  if (bagsPerAcre) line.dispatchedAcres = round2(line.dispatchedAcres + bags / bagsPerAcre)
}

const inDateRange = (date: string, { from, to }: SummaryFilters) =>
  (from === '' || date >= from) && (to === '' || date <= to)

const identityFilters = (filters: SummaryFilters): SummaryFilters => ({
  ...filters,
  from: '',
  to: '',
})

const plantationRecord = (plantation: FieldPlantation): FilterableRecord => ({
  farmer: plantation.field.farmer,
  variety: plantation.variety,
  seedSize: plantation.seedSize,
})

/** Records the overview filter bar uses for station, variety and seed-size options. */
export function filterablePlantationRecords(
  plantations: ReadonlyArray<FieldPlantation>,
  dispatches: ReadonlyArray<SeedDispatch>,
  transfers: ReadonlyArray<StockTransfer>,
): FilterableRecord[] {
  const records: FilterableRecord[] = plantations.map(plantationRecord)
  for (const row of toLineRows(dispatches)) {
    if (row.status === 'CANCELLED') continue
    records.push({ farmer: row.farmer, variety: row.variety, seedSize: row.seedSize })
  }
  for (const transfer of transfers) {
    if (isCancelledTransfer(transfer)) continue
    for (const line of transfer.lines) {
      records.push({
        farmer: transfer.fromFarmer,
        variety: line.variety,
        seedSize: line.seedSize,
      })
      records.push({
        farmer: transfer.toFarmer,
        variety: line.variety,
        seedSize: line.seedSize,
      })
    }
  }
  return records
}

/**
 * Farmer, variety and seed size rows. Cancelled trucks and cancelled transfers are left out.
 * In-transit bags count as received. Net received is dispatched bags plus transfers in, minus transfers out.
 * Station, variety and seed size narrow every source. Dates change only planted; remaining uses the full season.
 */
export function plantingLines(
  plantations: ReadonlyArray<FieldPlantation>,
  dispatches: ReadonlyArray<SeedDispatch>,
  transfers: ReadonlyArray<StockTransfer>,
  sizes: ReadonlyArray<VarietySeedSize>,
  filters: SummaryFilters,
): PlantingLine[] {
  const lines = new Map<string, PlantingLine>()
  const identity = identityFilters(filters)

  const take = (farmer: PlantingFarmer, variety: NamedRecord, seedSize: NamedRecord) => {
    const id = lineId(farmer.accountNumber, variety.name, seedSize.name)
    const existing = lines.get(id)
    if (existing) return existing
    const created = emptyLine(farmer, variety, seedSize)
    lines.set(id, created)
    return created
  }

  for (const row of toLineRows(dispatches)) {
    if (row.status === 'CANCELLED') continue
    if (!matchesRecord({ farmer: row.farmer, variety: row.variety, seedSize: row.seedSize }, identity)) {
      continue
    }
    const line = take(farmerFromDispatch(row.farmer), row.variety, row.seedSize)
    applyReceived(line, row.bags, row.bagsPerAcre)
  }

  for (const transfer of transfers) {
    if (isCancelledTransfer(transfer)) continue
    for (const row of transfer.lines) {
      const rate = bagsPerAcreOf(sizes, row.variety.id, row.seedSize.id)
      if (
        matchesRecord(
          { farmer: transfer.toFarmer, variety: row.variety, seedSize: row.seedSize },
          identity,
        )
      ) {
        applyReceived(
          take(farmerFromTransfer(transfer.toFarmer), row.variety, row.seedSize),
          row.bags,
          rate,
        )
      }
      if (
        matchesRecord(
          { farmer: transfer.fromFarmer, variety: row.variety, seedSize: row.seedSize },
          identity,
        )
      ) {
        applyReceived(
          take(farmerFromTransfer(transfer.fromFarmer), row.variety, row.seedSize),
          -row.bags,
          rate,
        )
      }
    }
  }

  for (const plantation of plantations) {
    if (!matchesRecord(plantationRecord(plantation), identity)) continue
    const line = take(
      farmerFromPlantation(plantation),
      plantation.variety,
      plantation.seedSize,
    )
    line.farmer = farmerFromPlantation(plantation)
    line.seasonPlantedBags += plantation.bags
    line.seasonPlantedAcres = round2(line.seasonPlantedAcres + plantation.acresPlanted)
    if (!inDateRange(plantation.startDate, filters)) continue
    line.plantedBags += plantation.bags
    line.plantedAcres = round2(line.plantedAcres + plantation.acresPlanted)
  }

  return [...lines.values()].sort(
    (left, right) =>
      left.farmer.name.localeCompare(right.farmer.name) ||
      left.variety.name.localeCompare(right.variety.name) ||
      left.seedSize.name.localeCompare(right.seedSize.name),
  )
}

const quantityOf = (line: PlantingLine, unit: PlantationUnit) =>
  unit === 'bags'
    ? {
        dispatched: line.dispatchedBags,
        planted: line.plantedBags,
        seasonPlanted: line.seasonPlantedBags,
      }
    : {
        dispatched: line.dispatchedAcres,
        planted: line.plantedAcres,
        seasonPlanted: line.seasonPlantedAcres,
      }

/** Remaining and excess from one dispatched and planted pair. */
export function measureFromQuantities(dispatched: number, planted: number): PlantingMeasure {
  const sent = round2(dispatched)
  const sown = round2(planted)
  return {
    dispatched: sent,
    planted: sown,
    remaining: round2(Math.max(0, sent - sown)),
    excess: round2(Math.max(0, sown - sent)),
  }
}

export function addMeasures(left: PlantingMeasure, right: PlantingMeasure): PlantingMeasure {
  return {
    dispatched: round2(left.dispatched + right.dispatched),
    planted: round2(left.planted + right.planted),
    remaining: round2(left.remaining + right.remaining),
    excess: round2(left.excess + right.excess),
  }
}

const EMPTY_MEASURE: PlantingMeasure = { dispatched: 0, planted: 0, remaining: 0, excess: 0 }

const measureFromHolding = (
  dispatched: number,
  planted: number,
  seasonPlanted: number,
): PlantingMeasure => {
  const holding = measureFromQuantities(dispatched, seasonPlanted)
  return { ...holding, planted: round2(planted) }
}

function groupKeyOf(line: PlantingLine, dimension: PlantationDimension) {
  if (dimension === 'variety') return { id: line.variety.id, label: line.variety.name }
  if (dimension === 'station') return { id: line.farmer.station.id, label: line.farmer.station.name }
  return { id: line.farmer.family.id, label: line.farmer.family.name }
}

/** Family holdings for the overview. Remaining and excess are taken after the family’s seed is added. */
export function familyHoldings(
  lines: ReadonlyArray<PlantingLine>,
  unit: PlantationUnit,
): FamilyHolding[] {
  return groupHoldings(lines, unit, 'family')
}

/** Groups the overview by family, variety or station. */
export function groupHoldings(
  lines: ReadonlyArray<PlantingLine>,
  unit: PlantationUnit,
  dimension: PlantationDimension,
): FamilyHolding[] {
  const groups = new Map<
    string,
    {
      id: string
      label: string
      dispatched: number
      planted: number
      seasonPlanted: number
      farmers: Map<string, FamilyFarmer>
      lines: PlantingLine[]
    }
  >()

  for (const line of lines) {
    const { dispatched, planted, seasonPlanted } = quantityOf(line, unit)
    const key = groupKeyOf(line, dimension)
    const group = groups.get(key.id) ?? {
      id: key.id,
      label: key.label,
      dispatched: 0,
      planted: 0,
      seasonPlanted: 0,
      farmers: new Map<string, FamilyFarmer>(),
      lines: [],
    }
    group.dispatched = round2(group.dispatched + dispatched)
    group.planted = round2(group.planted + planted)
    group.seasonPlanted = round2(group.seasonPlanted + seasonPlanted)
    group.lines.push(line)
    const farmer = group.farmers.get(line.farmer.id) ?? {
      id: line.farmer.id,
      farmer: line.farmer,
      dispatched: 0,
      planted: 0,
    }
    farmer.dispatched = round2(farmer.dispatched + dispatched)
    farmer.planted = round2(farmer.planted + planted)
    group.farmers.set(line.farmer.id, farmer)
    groups.set(group.id, group)
  }

  return [...groups.values()]
    .map((group) => ({
      id: group.id,
      label: group.label,
      measure: measureFromHolding(group.dispatched, group.planted, group.seasonPlanted),
      farmers: [...group.farmers.values()].sort((left, right) =>
        left.farmer.name.localeCompare(right.farmer.name),
      ),
      lines: [...group.lines].sort(
        (left, right) =>
          left.farmer.name.localeCompare(right.farmer.name) ||
          left.variety.name.localeCompare(right.variety.name) ||
          left.seedSize.name.localeCompare(right.seedSize.name),
      ),
    }))
    .sort((left, right) => left.label.localeCompare(right.label))
}

export function headlineOf(families: ReadonlyArray<FamilyHolding>): PlantingMeasure {
  return families.reduce((total, family) => addMeasures(total, family.measure), EMPTY_MEASURE)
}

/** Table footer for the group rows currently on screen. */
export function totalsOfFamilies(families: ReadonlyArray<FamilyHolding>): PlantingMeasure {
  return headlineOf(families)
}

export function familyGaps(
  families: ReadonlyArray<FamilyHolding>,
  kind: 'remaining' | 'excess',
): FamilyGap[] {
  return families
    .map((holding) => ({ holding, gap: holding.measure[kind] }))
    .filter(({ gap }) => gap > 0)
}

const byLabel = (left: string, right: string) => left.localeCompare(right)

/** Names read A to Z; numbers keep the current grouping order as the tie-break. */
export function sortFamilies(families: ReadonlyArray<FamilyHolding>, { key, direction }: GroupSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...families].sort((left, right) => {
    const names = byLabel(left.label, right.label)
    if (key === 'label') return factor * names
    return factor * (left.measure[key] - right.measure[key]) || names
  })
}

export function sortFamilyGaps(rows: ReadonlyArray<FamilyGap>, { key, direction }: GapSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => {
    const names = byLabel(left.holding.label, right.holding.label)
    if (key === 'gap') return factor * (left.gap - right.gap) || names
    return factor * names
  })
}

