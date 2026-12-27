import type { FieldPlantation } from '@/features/plantations/api/types'
import type { NamedRecord } from '@/features/seed-contracts/api/types'
import {
  matchesRecord,
  type FilterableRecord,
  type SummaryFilters,
} from '@/features/seed-contracts/lib/filters'
import type { FieldRouging } from '../api/types'
import type { RougingDimension } from '../search'

export type RougingFarmer = {
  id: string
  name: string
  accountNumber: string
  family: NamedRecord
  station: NamedRecord
}

/** One plantation's rouging coverage for the overview. */
export type PlantationCoverage = {
  id: string
  fieldName: string
  acres: number
  farmer: RougingFarmer
  officer: string
  variety: NamedRecord
  seedSize: NamedRecord
  rouged: boolean
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  latestStart: string | null
}

export type FamilyFarmerCoverage = {
  id: string
  farmer: RougingFarmer
  plantations: number
  rougedPlantations: number
  rougedAcres: number
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  latestStart: string | null
}

export type FamilyCoverage = {
  id: string
  label: string
  plantations: number
  rougedPlantations: number
  rougedAcres: number
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  latestStart: string | null
  farmers: FamilyFarmerCoverage[]
  plantationRows: PlantationCoverage[]
}

export type RougingHeadline = {
  rougedPlantations: number
  rougedAcres: number
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  waitingPlantations: number
}

export type SortDirection = 'asc' | 'desc'

export type GroupSortKey =
  | 'label'
  | 'plantations'
  | 'rougedPlantations'
  | 'rougedAcres'
  | 'rounds'
  | 'virusInfectedPlantsRemoved'
  | 'offVarietyPlantsRemoved'
  | 'latestStart'

export type GroupSort = {
  key: GroupSortKey
  direction: SortDirection
}

export type GapSortKey = 'family' | 'acres'

export type GapSort = {
  key: GapSortKey
  direction: SortDirection
}

export type CoverageTotals = {
  plantations: number
  rougedPlantations: number
  rougedAcres: number
  rounds: number
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
}

const round2 = (value: number) => Math.round(value * 100) / 100

const farmerFromPlantation = (plantation: FieldPlantation): RougingFarmer => ({
  id: plantation.field.farmer.id,
  name: plantation.field.farmer.name,
  accountNumber: plantation.field.farmer.accountNumber,
  family: plantation.field.farmer.family,
  station: plantation.field.farmer.station,
})

const laterDate = (current: string | null, next: string | null) => {
  if (current === null) return next
  if (next === null) return current
  return current >= next ? current : next
}

const inDateRange = (date: string, { from, to }: SummaryFilters) =>
  (from === '' || date >= from) && (to === '' || date <= to)

const identityFilters = (filters: SummaryFilters): SummaryFilters => ({
  ...filters,
  from: '',
  to: '',
})

/** Stations, varieties and sizes come from the season's plantations. */
export function filterableRougingRecords(
  plantations: ReadonlyArray<FieldPlantation>,
): FilterableRecord[] {
  return plantations.map((plantation) => ({
    farmer: plantation.field.farmer,
    variety: plantation.variety,
    seedSize: plantation.seedSize,
  }))
}

const plantationMatchesFilters = (plantation: FieldPlantation, filters: SummaryFilters) =>
  matchesRecord(
    {
      farmer: plantation.field.farmer,
      variety: plantation.variety,
      seedSize: plantation.seedSize,
    },
    identityFilters(filters),
  )

/** Plantation rows for the overview. Dates count rounds that start in range. */
export function plantationCoverages(
  plantations: ReadonlyArray<FieldPlantation>,
  rougings: ReadonlyArray<FieldRouging>,
  filters: SummaryFilters,
): PlantationCoverage[] {
  const byPlantation = new Map<
    string,
    {
      rounds: number
      virusInfectedPlantsRemoved: number
      offVarietyPlantsRemoved: number
      latestStart: string
    }
  >()
  for (const row of rougings) {
    if (!inDateRange(row.startDate, filters)) continue
    const current = byPlantation.get(row.plantation.id) ?? {
      rounds: 0,
      virusInfectedPlantsRemoved: 0,
      offVarietyPlantsRemoved: 0,
      latestStart: row.startDate,
    }
    current.rounds += 1
    current.virusInfectedPlantsRemoved = round2(
      current.virusInfectedPlantsRemoved + (row.virusInfectedPlantsRemoved ?? 0),
    )
    current.offVarietyPlantsRemoved = round2(
      current.offVarietyPlantsRemoved + (row.offVarietyPlantsRemoved ?? 0),
    )
    current.latestStart = laterDate(current.latestStart, row.startDate) ?? row.startDate
    byPlantation.set(row.plantation.id, current)
  }

  return plantations
    .flatMap((plantation) => {
      if (!plantationMatchesFilters(plantation, filters)) return []
      const coverage = byPlantation.get(plantation.id)
      return [
        {
          id: plantation.id,
          fieldName: plantation.field.name,
          acres: plantation.acresPlanted,
          farmer: farmerFromPlantation(plantation),
          officer: plantation.field.assignedOfficer.name,
          variety: plantation.variety,
          seedSize: plantation.seedSize,
          rouged: coverage !== undefined,
          rounds: coverage?.rounds ?? 0,
          virusInfectedPlantsRemoved: coverage?.virusInfectedPlantsRemoved ?? 0,
          offVarietyPlantsRemoved: coverage?.offVarietyPlantsRemoved ?? 0,
          latestStart: coverage?.latestStart ?? null,
        },
      ]
    })
    .sort(
      (left, right) =>
        left.farmer.name.localeCompare(right.farmer.name) ||
        left.fieldName.localeCompare(right.fieldName),
    )
}

export function headlineOf(rows: ReadonlyArray<PlantationCoverage>): RougingHeadline {
  return rows.reduce<RougingHeadline>(
    (total, row) => ({
      rougedPlantations: total.rougedPlantations + (row.rouged ? 1 : 0),
      rougedAcres: round2(total.rougedAcres + (row.rouged ? row.acres : 0)),
      rounds: total.rounds + row.rounds,
      virusInfectedPlantsRemoved: round2(
        total.virusInfectedPlantsRemoved + row.virusInfectedPlantsRemoved,
      ),
      offVarietyPlantsRemoved: round2(total.offVarietyPlantsRemoved + row.offVarietyPlantsRemoved),
      waitingPlantations: total.waitingPlantations + (row.rouged ? 0 : 1),
    }),
    {
      rougedPlantations: 0,
      rougedAcres: 0,
      rounds: 0,
      virusInfectedPlantsRemoved: 0,
      offVarietyPlantsRemoved: 0,
      waitingPlantations: 0,
    },
  )
}

function groupKeysOf(row: PlantationCoverage, dimension: RougingDimension) {
  if (dimension === 'station') return [{ id: row.farmer.station.id, label: row.farmer.station.name }]
  if (dimension === 'variety') return [{ id: row.variety.id, label: row.variety.name }]
  return [{ id: row.farmer.family.id, label: row.farmer.family.name }]
}

function addCoverage(
  group: {
    plantations: number
    rougedPlantations: number
    rougedAcres: number
    rounds: number
    virusInfectedPlantsRemoved: number
    offVarietyPlantsRemoved: number
    latestStart: string | null
    farmers: Map<string, FamilyFarmerCoverage>
    plantationRows: PlantationCoverage[]
  },
  row: PlantationCoverage,
) {
  group.plantations += 1
  group.rounds += row.rounds
  group.virusInfectedPlantsRemoved = round2(
    group.virusInfectedPlantsRemoved + row.virusInfectedPlantsRemoved,
  )
  group.offVarietyPlantsRemoved = round2(
    group.offVarietyPlantsRemoved + row.offVarietyPlantsRemoved,
  )
  group.latestStart = laterDate(group.latestStart, row.latestStart)
  if (row.rouged) {
    group.rougedPlantations += 1
    group.rougedAcres = round2(group.rougedAcres + row.acres)
  }
  group.plantationRows.push(row)

  const farmer = group.farmers.get(row.farmer.id) ?? {
    id: row.farmer.id,
    farmer: row.farmer,
    plantations: 0,
    rougedPlantations: 0,
    rougedAcres: 0,
    rounds: 0,
    virusInfectedPlantsRemoved: 0,
    offVarietyPlantsRemoved: 0,
    latestStart: null,
  }
  farmer.plantations += 1
  farmer.rounds += row.rounds
  farmer.virusInfectedPlantsRemoved = round2(
    farmer.virusInfectedPlantsRemoved + row.virusInfectedPlantsRemoved,
  )
  farmer.offVarietyPlantsRemoved = round2(
    farmer.offVarietyPlantsRemoved + row.offVarietyPlantsRemoved,
  )
  farmer.latestStart = laterDate(farmer.latestStart, row.latestStart)
  if (row.rouged) {
    farmer.rougedPlantations += 1
    farmer.rougedAcres = round2(farmer.rougedAcres + row.acres)
  }
  group.farmers.set(row.farmer.id, farmer)
}

/** Groups coverage by family, variety or station. */
export function groupCoverages(
  rows: ReadonlyArray<PlantationCoverage>,
  dimension: RougingDimension,
): FamilyCoverage[] {
  const groups = new Map<
    string,
    {
      id: string
      label: string
      plantations: number
      rougedPlantations: number
      rougedAcres: number
      rounds: number
      virusInfectedPlantsRemoved: number
      offVarietyPlantsRemoved: number
      latestStart: string | null
      farmers: Map<string, FamilyFarmerCoverage>
      plantationRows: PlantationCoverage[]
    }
  >()

  for (const row of rows) {
    for (const key of groupKeysOf(row, dimension)) {
      const group = groups.get(key.id) ?? {
        id: key.id,
        label: key.label,
        plantations: 0,
        rougedPlantations: 0,
        rougedAcres: 0,
        rounds: 0,
        virusInfectedPlantsRemoved: 0,
        offVarietyPlantsRemoved: 0,
        latestStart: null,
        farmers: new Map<string, FamilyFarmerCoverage>(),
        plantationRows: [],
      }
      addCoverage(group, row)
      groups.set(group.id, group)
    }
  }

  return [...groups.values()]
    .map((group) => ({
      id: group.id,
      label: group.label,
      plantations: group.plantations,
      rougedPlantations: group.rougedPlantations,
      rougedAcres: group.rougedAcres,
      rounds: group.rounds,
      virusInfectedPlantsRemoved: group.virusInfectedPlantsRemoved,
      offVarietyPlantsRemoved: group.offVarietyPlantsRemoved,
      latestStart: group.latestStart,
      farmers: [...group.farmers.values()].sort((left, right) =>
        left.farmer.name.localeCompare(right.farmer.name),
      ),
      plantationRows: [...group.plantationRows].sort(
        (left, right) =>
          left.farmer.name.localeCompare(right.farmer.name) ||
          left.fieldName.localeCompare(right.fieldName),
      ),
    }))
    .sort((left, right) => left.label.localeCompare(right.label))
}

const uniqueRowsOf = (groups: ReadonlyArray<FamilyCoverage>) => {
  const rows = new Map<string, PlantationCoverage>()
  for (const group of groups) {
    for (const row of group.plantationRows) rows.set(row.id, row)
  }
  return [...rows.values()]
}

export function totalsOfRows(rows: ReadonlyArray<PlantationCoverage>): CoverageTotals {
  return rows.reduce(
    (total, row) => ({
      plantations: total.plantations + 1,
      rougedPlantations: total.rougedPlantations + (row.rouged ? 1 : 0),
      rougedAcres: round2(total.rougedAcres + (row.rouged ? row.acres : 0)),
      rounds: total.rounds + row.rounds,
      virusInfectedPlantsRemoved: round2(
        total.virusInfectedPlantsRemoved + row.virusInfectedPlantsRemoved,
      ),
      offVarietyPlantsRemoved: round2(total.offVarietyPlantsRemoved + row.offVarietyPlantsRemoved),
    }),
    {
      plantations: 0,
      rougedPlantations: 0,
      rougedAcres: 0,
      rounds: 0,
      virusInfectedPlantsRemoved: 0,
      offVarietyPlantsRemoved: 0,
    },
  )
}

export function totalsOfFamilies(families: ReadonlyArray<FamilyCoverage>) {
  return totalsOfRows(uniqueRowsOf(families))
}

/** Plantations that still have no rouging round. */
export function waitingPlantations(rows: ReadonlyArray<PlantationCoverage>) {
  return rows.filter((row) => !row.rouged)
}

export function matchesCoverageSearch(
  row: PlantationCoverage,
  dimension: RougingDimension,
  term: string,
) {
  if (!term) return true
  if (dimension === 'station') return row.farmer.station.name.toLowerCase().includes(term)
  if (dimension === 'variety') return row.variety.name.toLowerCase().includes(term)
  return row.farmer.family.name.toLowerCase().includes(term)
}

const byLabel = (left: string, right: string) => left.localeCompare(right)

export function sortFamilies(families: ReadonlyArray<FamilyCoverage>, { key, direction }: GroupSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...families].sort((left, right) => {
    const names = byLabel(left.label, right.label)
    if (key === 'label') return factor * names
    if (key === 'latestStart') {
      const leftValue = left.latestStart ?? ''
      const rightValue = right.latestStart ?? ''
      return factor * leftValue.localeCompare(rightValue) || names
    }
    return factor * (left[key] - right[key]) || names
  })
}

export function sortWaitingPlantations(
  rows: ReadonlyArray<PlantationCoverage>,
  { key, direction }: GapSort,
) {
  const factor = direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => {
    const names =
      byLabel(left.farmer.family.name, right.farmer.family.name) ||
      byLabel(left.farmer.name, right.farmer.name) ||
      byLabel(left.fieldName, right.fieldName)
    if (key === 'acres') return factor * (left.acres - right.acres) || names
    return factor * names
  })
}
