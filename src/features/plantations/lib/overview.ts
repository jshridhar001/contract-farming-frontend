import type { SeedDispatch } from '@/features/dispatch/api/types'
import { toLineRows } from '@/features/dispatch/lib/summary'
import type { FieldPlantation } from '../api/types'
import type { PlantationDimension, PlantationUnit } from '../search'

export type PlantingFarmer = {
  id: string
  name: string
  accountNumber: string
  family: { id: string; name: string }
  station: string
}

/** One farmer, variety and seed size: what was dispatched and what was planted. */
export type PlantingLine = {
  id: string
  farmer: PlantingFarmer
  variety: string
  seedSize: string
  dispatchedBags: number
  plantedBags: number
  dispatchedAcres: number
  plantedAcres: number
}

export type PlantingMeasure = {
  dispatched: number
  planted: number
  remaining: number
  excess: number
}

export type PlantingGroup = {
  id: string
  label: string
  hint?: string
  measure: PlantingMeasure
}

export type SortDirection = 'asc' | 'desc'

export type GroupSortKey = 'label' | 'dispatched' | 'planted' | 'remaining' | 'excess'

export type GroupSort = {
  key: GroupSortKey
  direction: SortDirection
}

export type GapSortKey = 'farmer' | 'station' | 'variety' | 'seedSize' | 'gap'

export type GapSort = {
  key: GapSortKey
  direction: SortDirection
}

export type GapRow = { line: PlantingLine; gap: number }

const round2 = (value: number) => Math.round(value * 100) / 100

/** Size names match with or without a trailing mm. */
export const sizeKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/\s*mm$/, '')

const nameKey = (name: string) => name.trim().toLowerCase()

const lineId = (accountNumber: string, variety: string, seedSize: string) =>
  `${accountNumber}|${nameKey(variety)}|${sizeKey(seedSize)}`

const emptyLine = (
  farmer: PlantingFarmer,
  variety: string,
  seedSize: string,
): PlantingLine => ({
  id: lineId(farmer.accountNumber, variety, seedSize),
  farmer,
  variety,
  seedSize,
  dispatchedBags: 0,
  plantedBags: 0,
  dispatchedAcres: 0,
  plantedAcres: 0,
})

function farmerFromPlantation(plantation: FieldPlantation): PlantingFarmer {
  const { farmer } = plantation.field
  return {
    id: farmer.id,
    name: farmer.name,
    accountNumber: farmer.accountNumber,
    family: farmer.family,
    station: farmer.station.name,
  }
}

/**
 * Farmer, variety and seed size rows. Cancelled trucks are left out.
 * In-transit bags count as dispatched. Transfers are not included.
 */
export function plantingLines(
  plantations: ReadonlyArray<FieldPlantation>,
  dispatches: ReadonlyArray<SeedDispatch>,
): PlantingLine[] {
  const lines = new Map<string, PlantingLine>()

  const take = (farmer: PlantingFarmer, variety: string, seedSize: string) => {
    const id = lineId(farmer.accountNumber, variety, seedSize)
    const existing = lines.get(id)
    if (existing) return existing
    const created = emptyLine(farmer, variety, seedSize)
    lines.set(id, created)
    return created
  }

  for (const row of toLineRows(dispatches)) {
    if (row.status === 'CANCELLED') continue
    const line = take(
      {
        id: row.farmer.id,
        name: row.farmer.name,
        accountNumber: row.farmer.accountNumber,
        family: row.farmer.family,
        station: row.farmer.station.name,
      },
      row.variety.name,
      row.seedSize.name,
    )
    line.dispatchedBags += row.bags
    if (row.bagsPerAcre) line.dispatchedAcres = round2(line.dispatchedAcres + row.bags / row.bagsPerAcre)
  }

  for (const plantation of plantations) {
    const line = take(
      farmerFromPlantation(plantation),
      plantation.variety.name,
      plantation.seedSize.name,
    )
    line.farmer = farmerFromPlantation(plantation)
    line.plantedBags += plantation.bags
    line.plantedAcres = round2(line.plantedAcres + plantation.acresPlanted)
  }

  return [...lines.values()].sort((left, right) =>
    left.farmer.name.localeCompare(right.farmer.name) ||
    left.variety.localeCompare(right.variety) ||
    left.seedSize.localeCompare(right.seedSize),
  )
}

const quantityOf = (line: PlantingLine, unit: PlantationUnit) =>
  unit === 'bags'
    ? { dispatched: line.dispatchedBags, planted: line.plantedBags }
    : { dispatched: line.dispatchedAcres, planted: line.plantedAcres }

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

/** Remaining and excess stay on the line, so a surplus size does not cover a short size. */
export function measureOf(line: PlantingLine, unit: PlantationUnit): PlantingMeasure {
  const { dispatched, planted } = quantityOf(line, unit)
  return measureFromQuantities(dispatched, planted)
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

export function headlineOf(lines: ReadonlyArray<PlantingLine>, unit: PlantationUnit): PlantingMeasure {
  return lines.reduce((total, line) => addMeasures(total, measureOf(line, unit)), EMPTY_MEASURE)
}

/** Table footer for the grouped rows currently on screen. */
export function totalsOfGroups(groups: ReadonlyArray<PlantingGroup>): PlantingMeasure {
  return groups.reduce((total, group) => addMeasures(total, group.measure), EMPTY_MEASURE)
}

function groupKeyOf(line: PlantingLine, dimension: PlantationDimension) {
  if (dimension === 'family') {
    return { id: line.farmer.family.id, label: line.farmer.family.name }
  }
  if (dimension === 'station') return { id: nameKey(line.farmer.station), label: line.farmer.station }
  if (dimension === 'variety') return { id: nameKey(line.variety), label: line.variety }
  if (dimension === 'size') return { id: sizeKey(line.seedSize), label: line.seedSize }
  return {
    id: line.farmer.accountNumber,
    label: line.farmer.name,
    hint: `${line.farmer.accountNumber} · ${line.farmer.station}`,
  }
}

export function groupPlanting(
  lines: ReadonlyArray<PlantingLine>,
  dimension: PlantationDimension,
  unit: PlantationUnit,
): PlantingGroup[] {
  const groups = new Map<string, PlantingGroup>()
  for (const line of lines) {
    const key = groupKeyOf(line, dimension)
    const measure = measureOf(line, unit)
    const group = groups.get(key.id)
    if (group) group.measure = addMeasures(group.measure, measure)
    else groups.set(key.id, { ...key, measure })
  }
  const rows = [...groups.values()]
  // A family is one holding: seed one farmer did not plant can cover another farmer.
  if (dimension === 'family') {
    for (const group of rows) {
      group.measure = measureFromQuantities(group.measure.dispatched, group.measure.planted)
    }
  }
  return rows.sort((left, right) => left.label.localeCompare(right.label))
}

export function gapLines(
  lines: ReadonlyArray<PlantingLine>,
  unit: PlantationUnit,
  kind: 'remaining' | 'excess',
): GapRow[] {
  return lines
    .map((line) => ({ line, gap: measureOf(line, unit)[kind] }))
    .filter(({ gap }) => gap > 0)
    .sort(
      (left, right) =>
        right.gap - left.gap || left.line.farmer.name.localeCompare(right.line.farmer.name),
    )
}

const byLabel = (left: string, right: string) => left.localeCompare(right)

/** Names read A to Z; numbers keep the current grouping order as the tie-break. */
export function sortGroups(groups: ReadonlyArray<PlantingGroup>, { key, direction }: GroupSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...groups].sort((left, right) => {
    const names = byLabel(left.label, right.label)
    if (key === 'label') return factor * names
    return factor * (left.measure[key] - right.measure[key]) || names
  })
}

const gapText = (row: GapRow, key: Exclude<GapSortKey, 'gap'>) => {
  if (key === 'farmer') return row.line.farmer.name
  if (key === 'station') return row.line.farmer.station
  if (key === 'variety') return row.line.variety
  return row.line.seedSize
}

export function sortGapRows(rows: ReadonlyArray<GapRow>, { key, direction }: GapSort) {
  const factor = direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => {
    const names = byLabel(left.line.farmer.name, right.line.farmer.name)
    if (key === 'gap') return factor * (left.gap - right.gap) || names
    return factor * byLabel(gapText(left, key), gapText(right, key)) || names
  })
}
