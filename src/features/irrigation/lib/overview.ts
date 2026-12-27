import type { FarmerField } from '@/features/fields/api/types'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { NamedRecord } from '@/features/seed-contracts/api/types'
import {
  ALL,
  matchesRecord,
  type FilterableRecord,
  type SummaryFilters,
} from '@/features/seed-contracts/lib/filters'
import type { FieldIrrigation } from '../api/types'
import type { IrrigationDimension } from '../search'

export type IrrigationFarmer = {
  id: string
  name: string
  accountNumber: string
  family: NamedRecord
  station: NamedRecord
}

export type FieldSowing = {
  variety: NamedRecord
  seedSize: NamedRecord
}

/** One field's irrigation coverage for the overview. */
export type FieldCoverage = {
  id: string
  fieldName: string
  acres: number
  farmer: IrrigationFarmer
  officer: string
  planted: boolean
  sowings: FieldSowing[]
  irrigated: boolean
  cycles: number
  latestCycle: number | null
}

export type FamilyFarmerCoverage = {
  id: string
  farmer: IrrigationFarmer
  fields: number
  irrigatedFields: number
  irrigatedAcres: number
  cycles: number
  latestCycle: number | null
}

export type FamilyCoverage = {
  id: string
  label: string
  fields: number
  irrigatedFields: number
  irrigatedAcres: number
  cycles: number
  latestCycle: number | null
  farmers: FamilyFarmerCoverage[]
  fieldRows: FieldCoverage[]
}

export type IrrigationHeadline = {
  irrigatedFields: number
  irrigatedAcres: number
  cycles: number
  waitingFields: number
}

export type SortDirection = 'asc' | 'desc'

export type GroupSortKey =
  | 'label'
  | 'fields'
  | 'irrigatedFields'
  | 'irrigatedAcres'
  | 'cycles'
  | 'latestCycle'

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
  fields: number
  irrigatedFields: number
  irrigatedAcres: number
  cycles: number
}

const round2 = (value: number) => Math.round(value * 100) / 100

const farmerFromField = (field: FarmerField): IrrigationFarmer => ({
  id: field.farmer.id,
  name: field.farmer.name,
  accountNumber: field.farmer.accountNumber,
  family: field.farmer.family,
  station: field.farmer.station,
})

const laterCycle = (current: number | null, next: number | null) => {
  if (current === null) return next
  if (next === null) return current
  return Math.max(current, next)
}

const inDateRange = (date: string, { from, to }: SummaryFilters) =>
  (from === '' || date >= from) && (to === '' || date <= to)

const identityFilters = (filters: SummaryFilters): SummaryFilters => ({
  ...filters,
  from: '',
  to: '',
})

/** Stations come from every field; varieties and sizes come from sowings. */
export function filterableIrrigationRecords(
  fields: ReadonlyArray<FarmerField>,
  plantations: ReadonlyArray<FieldPlantation>,
): FilterableRecord[] {
  return [
    ...fields.map((field) => ({
      farmer: field.farmer,
      variety: null,
      seedSize: null,
    })),
    ...plantations.map((plantation) => ({
      farmer: plantation.field.farmer,
      variety: plantation.variety,
      seedSize: plantation.seedSize,
    })),
  ]
}

const fieldMatchesFilters = (
  field: FarmerField,
  sowings: ReadonlyArray<FieldSowing>,
  filters: SummaryFilters,
) => {
  const identity = identityFilters(filters)
  if (identity.stationId !== ALL && field.farmer.station.id !== identity.stationId) return false
  if (identity.varietyId === ALL && identity.seedSizeId === ALL) return true
  return sowings.some((sowing) =>
    matchesRecord(
      { farmer: field.farmer, variety: sowing.variety, seedSize: sowing.seedSize },
      identity,
    ),
  )
}

/** Field rows for the overview. A field is planted when it has at least one sowing. */
export function fieldCoverages(
  fields: ReadonlyArray<FarmerField>,
  plantations: ReadonlyArray<FieldPlantation>,
  irrigations: ReadonlyArray<FieldIrrigation>,
  filters: SummaryFilters,
): FieldCoverage[] {
  const sowingsByField = new Map<string, FieldSowing[]>()
  for (const row of plantations) {
    const sowings = sowingsByField.get(row.field.id) ?? []
    sowings.push({ variety: row.variety, seedSize: row.seedSize })
    sowingsByField.set(row.field.id, sowings)
  }

  const byField = new Map<string, { cycles: number; latestCycle: number }>()
  for (const row of irrigations) {
    if (!inDateRange(row.startDate, filters)) continue
    const current = byField.get(row.field.id) ?? { cycles: 0, latestCycle: 0 }
    current.cycles += 1
    current.latestCycle = Math.max(current.latestCycle, row.cycleNumber)
    byField.set(row.field.id, current)
  }

  return fields
    .flatMap((field) => {
      const sowings = sowingsByField.get(field.id) ?? []
      if (!fieldMatchesFilters(field, sowings, filters)) return []
      const coverage = byField.get(field.id)
      return [
        {
          id: field.id,
          fieldName: field.name,
          acres: field.acres,
          farmer: farmerFromField(field),
          officer: field.assignedOfficer.name,
          planted: sowings.length > 0,
          sowings,
          irrigated: coverage !== undefined,
          cycles: coverage?.cycles ?? 0,
          latestCycle: coverage?.latestCycle ?? null,
        },
      ]
    })
    .sort(
      (left, right) =>
        left.farmer.name.localeCompare(right.farmer.name) ||
        left.fieldName.localeCompare(right.fieldName),
    )
}

export function headlineOf(rows: ReadonlyArray<FieldCoverage>): IrrigationHeadline {
  return rows.reduce<IrrigationHeadline>(
    (total, row) => ({
      irrigatedFields: total.irrigatedFields + (row.irrigated ? 1 : 0),
      irrigatedAcres: round2(total.irrigatedAcres + (row.irrigated ? row.acres : 0)),
      cycles: total.cycles + row.cycles,
      waitingFields: total.waitingFields + (row.planted && !row.irrigated ? 1 : 0),
    }),
    { irrigatedFields: 0, irrigatedAcres: 0, cycles: 0, waitingFields: 0 },
  )
}

function groupKeysOf(row: FieldCoverage, dimension: IrrigationDimension) {
  if (dimension === 'station') return [{ id: row.farmer.station.id, label: row.farmer.station.name }]
  if (dimension === 'variety') {
    const varieties = new Map<string, NamedRecord>()
    for (const sowing of row.sowings) varieties.set(sowing.variety.id, sowing.variety)
    return [...varieties.values()].map((variety) => ({ id: variety.id, label: variety.name }))
  }
  return [{ id: row.farmer.family.id, label: row.farmer.family.name }]
}

function addCoverage(
  group: {
    fields: number
    irrigatedFields: number
    irrigatedAcres: number
    cycles: number
    latestCycle: number | null
    farmers: Map<string, FamilyFarmerCoverage>
    fieldRows: FieldCoverage[]
  },
  row: FieldCoverage,
) {
  group.fields += 1
  group.cycles += row.cycles
  group.latestCycle = laterCycle(group.latestCycle, row.latestCycle)
  if (row.irrigated) {
    group.irrigatedFields += 1
    group.irrigatedAcres = round2(group.irrigatedAcres + row.acres)
  }
  group.fieldRows.push(row)

  const farmer = group.farmers.get(row.farmer.id) ?? {
    id: row.farmer.id,
    farmer: row.farmer,
    fields: 0,
    irrigatedFields: 0,
    irrigatedAcres: 0,
    cycles: 0,
    latestCycle: null,
  }
  farmer.fields += 1
  farmer.cycles += row.cycles
  farmer.latestCycle = laterCycle(farmer.latestCycle, row.latestCycle)
  if (row.irrigated) {
    farmer.irrigatedFields += 1
    farmer.irrigatedAcres = round2(farmer.irrigatedAcres + row.acres)
  }
  group.farmers.set(row.farmer.id, farmer)
}

/** Family coverage for the overview. Opening a family shows each field. */
export function familyCoverages(rows: ReadonlyArray<FieldCoverage>): FamilyCoverage[] {
  return groupCoverages(rows, 'family')
}

/** Groups coverage by family, variety or station. Variety can place one field in more than one group. */
export function groupCoverages(
  rows: ReadonlyArray<FieldCoverage>,
  dimension: IrrigationDimension,
): FamilyCoverage[] {
  const groups = new Map<
    string,
    {
      id: string
      label: string
      fields: number
      irrigatedFields: number
      irrigatedAcres: number
      cycles: number
      latestCycle: number | null
      farmers: Map<string, FamilyFarmerCoverage>
      fieldRows: FieldCoverage[]
    }
  >()

  for (const row of rows) {
    for (const key of groupKeysOf(row, dimension)) {
      const group = groups.get(key.id) ?? {
        id: key.id,
        label: key.label,
        fields: 0,
        irrigatedFields: 0,
        irrigatedAcres: 0,
        cycles: 0,
        latestCycle: null,
        farmers: new Map<string, FamilyFarmerCoverage>(),
        fieldRows: [],
      }
      addCoverage(group, row)
      groups.set(group.id, group)
    }
  }

  return [...groups.values()]
    .map((group) => ({
      id: group.id,
      label: group.label,
      fields: group.fields,
      irrigatedFields: group.irrigatedFields,
      irrigatedAcres: group.irrigatedAcres,
      cycles: group.cycles,
      latestCycle: group.latestCycle,
      farmers: [...group.farmers.values()].sort((left, right) =>
        left.farmer.name.localeCompare(right.farmer.name),
      ),
      fieldRows: [...group.fieldRows].sort(
        (left, right) =>
          left.farmer.name.localeCompare(right.farmer.name) ||
          left.fieldName.localeCompare(right.fieldName),
      ),
    }))
    .sort((left, right) => left.label.localeCompare(right.label))
}

const uniqueRowsOf = (groups: ReadonlyArray<FamilyCoverage>) => {
  const rows = new Map<string, FieldCoverage>()
  for (const group of groups) {
    for (const row of group.fieldRows) rows.set(row.id, row)
  }
  return [...rows.values()]
}

export function totalsOfRows(rows: ReadonlyArray<FieldCoverage>): CoverageTotals {
  return rows.reduce(
    (total, row) => ({
      fields: total.fields + 1,
      irrigatedFields: total.irrigatedFields + (row.irrigated ? 1 : 0),
      irrigatedAcres: round2(total.irrigatedAcres + (row.irrigated ? row.acres : 0)),
      cycles: total.cycles + row.cycles,
    }),
    { fields: 0, irrigatedFields: 0, irrigatedAcres: 0, cycles: 0 },
  )
}

export function totalsOfFamilies(families: ReadonlyArray<FamilyCoverage>) {
  return totalsOfRows(uniqueRowsOf(families))
}

/** Planted fields that still have no irrigation cycle. */
export function waitingFields(rows: ReadonlyArray<FieldCoverage>) {
  return rows.filter((row) => row.planted && !row.irrigated)
}

export function matchesCoverageSearch(
  row: FieldCoverage,
  dimension: IrrigationDimension,
  term: string,
) {
  if (!term) return true
  if (dimension === 'station') return row.farmer.station.name.toLowerCase().includes(term)
  if (dimension === 'variety') {
    return row.sowings.some((sowing) => sowing.variety.name.toLowerCase().includes(term))
  }
  return row.farmer.family.name.toLowerCase().includes(term)
}

const byLabel = (left: string, right: string) => left.localeCompare(right)

export function sortFamilies(families: ReadonlyArray<FamilyCoverage>, { key, direction }: GroupSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...families].sort((left, right) => {
    const names = byLabel(left.label, right.label)
    if (key === 'label') return factor * names
    const leftValue = left[key] ?? -1
    const rightValue = right[key] ?? -1
    return factor * (leftValue - rightValue) || names
  })
}

export function sortWaitingFields(rows: ReadonlyArray<FieldCoverage>, { key, direction }: GapSort) {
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
