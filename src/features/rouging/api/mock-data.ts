import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type {
  CreateFieldRougingBody,
  FieldRouging,
  RougingPlantation,
  UpdateFieldRougingBody,
} from './types'

const CREATED_BY = { id: 'user-head-office', name: 'Head Office' }

const seeded = new Map<string, FieldRouging[]>()
const created = new Map<string, FieldRouging[]>()
const overrides = new Map<string, FieldRouging>()
const deleted = new Set<string>()

function rougingPlantationFrom(plantation: FieldPlantation): RougingPlantation {
  return {
    id: plantation.id,
    field: plantation.field,
    variety: plantation.variety,
    seedSize: plantation.seedSize,
  }
}

function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function clampToSeason(season: Season, isoDate: string) {
  if (isoDate < season.startDate) return season.startDate
  if (isoDate > season.endDate) return season.endDate
  return isoDate
}

function sampleRow(
  season: Season,
  plantation: FieldPlantation,
  index: number,
): FieldRouging {
  const startDate = clampToSeason(season, addDays(plantation.startDate, 45 + index))
  const endDate = clampToSeason(season, addDays(startDate, 3))
  const stamp = `${startDate}T08:00:00.000Z`
  return {
    id: `rouging-${season.id}-${plantation.id}`,
    farmingSeasonId: season.id,
    plantation: rougingPlantationFrom(plantation),
    startDate,
    endDate: endDate < startDate ? startDate : endDate,
    virusInfectedPlantsRemoved: index % 2 === 0 ? 12 + index : null,
    offVarietyPlantsRemoved: index % 3 === 0 ? 4 : 2.5,
    remarks: index % 2 === 0 ? 'First rouging of the crop.' : null,
    mediaUrls: [],
    createdBy: CREATED_BY,
    createdAt: stamp,
    updatedAt: stamp,
  }
}

function seedSeason(season: Season, plantations: ReadonlyArray<FieldPlantation>) {
  if (seeded.has(season.id)) return
  seeded.set(
    season.id,
    plantations.slice(0, 8).map((plantation, index) => sampleRow(season, plantation, index)),
  )
}

function applyStore(seasonId: string, rows: FieldRouging[]) {
  const visible = rows
    .filter((row) => !deleted.has(row.id))
    .map((row) => overrides.get(row.id) ?? row)
  return [...(created.get(seasonId) ?? []), ...visible].sort(
    (left, right) =>
      right.startDate.localeCompare(left.startDate) ||
      right.createdAt.localeCompare(left.createdAt),
  )
}

function allRows(seasonId: string) {
  return applyStore(seasonId, seeded.get(seasonId) ?? [])
}

function requirePlantation(plantations: ReadonlyArray<FieldPlantation>, plantationId: string) {
  const plantation = plantations.find((entry) => entry.id === plantationId)
  if (!plantation) throw new Error('Choose a plantation from this season.')
  return plantation
}

function findRouging(seasonId: string, rougingId: string) {
  const row = allRows(seasonId).find((entry) => entry.id === rougingId)
  if (!row) throw new Error('That rouging is no longer on the list.')
  return row
}

/** Sample rougings for the season, attached to the live plantation list. */
export function listSampleRougings(season: Season, plantations: ReadonlyArray<FieldPlantation>) {
  seedSeason(season, plantations)
  return allRows(season.id)
}

export function createSampleRouging(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  body: CreateFieldRougingBody,
) {
  seedSeason(season, plantations)
  const plantation = requirePlantation(plantations, body.plantationId)
  const now = new Date().toISOString()
  const rouging: FieldRouging = {
    id: `rouging-${crypto.randomUUID()}`,
    farmingSeasonId: season.id,
    plantation: rougingPlantationFrom(plantation),
    startDate: body.startDate,
    endDate: body.endDate,
    virusInfectedPlantsRemoved: body.virusInfectedPlantsRemoved,
    offVarietyPlantsRemoved: body.offVarietyPlantsRemoved,
    remarks: body.remarks,
    mediaUrls: body.mediaUrls,
    createdBy: CREATED_BY,
    createdAt: now,
    updatedAt: now,
  }
  created.set(season.id, [rouging, ...(created.get(season.id) ?? [])])
  return rouging
}

export function updateSampleRouging(
  season: Season,
  rougingId: string,
  changes: UpdateFieldRougingBody,
) {
  const current = findRouging(season.id, rougingId)
  const updated: FieldRouging = {
    ...current,
    startDate: changes.startDate ?? current.startDate,
    endDate: changes.endDate ?? current.endDate,
    virusInfectedPlantsRemoved:
      changes.virusInfectedPlantsRemoved === undefined
        ? current.virusInfectedPlantsRemoved
        : changes.virusInfectedPlantsRemoved,
    offVarietyPlantsRemoved:
      changes.offVarietyPlantsRemoved === undefined
        ? current.offVarietyPlantsRemoved
        : changes.offVarietyPlantsRemoved,
    remarks: changes.remarks === undefined ? current.remarks : changes.remarks,
    mediaUrls: changes.mediaUrls ?? current.mediaUrls,
    updatedAt: new Date().toISOString(),
  }
  const createdRows = created.get(season.id)
  if (createdRows?.some((row) => row.id === rougingId)) {
    created.set(
      season.id,
      createdRows.map((row) => (row.id === rougingId ? updated : row)),
    )
  } else {
    overrides.set(rougingId, updated)
  }
  return updated
}

export function deleteSampleRouging(season: Season, rougingId: string) {
  const rouging = findRouging(season.id, rougingId)
  const createdRows = created.get(season.id)
  if (createdRows?.some((row) => row.id === rougingId)) {
    created.set(
      season.id,
      createdRows.filter((row) => row.id !== rougingId),
    )
  } else {
    deleted.add(rougingId)
    overrides.delete(rougingId)
  }
  return rouging
}
