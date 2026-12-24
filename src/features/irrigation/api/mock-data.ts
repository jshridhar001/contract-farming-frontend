import type { FarmerField } from '@/features/fields/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type {
  CreateFieldIrrigationBody,
  FieldIrrigation,
  IrrigationField,
  UpdateFieldIrrigationBody,
} from './types'

const CREATED_BY = { id: 'user-head-office', name: 'Head Office' }

const seeded = new Map<string, FieldIrrigation[]>()
const created = new Map<string, FieldIrrigation[]>()
const overrides = new Map<string, FieldIrrigation>()
const deleted = new Set<string>()

function irrigationFieldFrom(field: FarmerField): IrrigationField {
  return {
    id: field.id,
    name: field.name,
    acres: field.acres,
    farmer: field.farmer,
    assignedOfficer: field.assignedOfficer,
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
  field: FarmerField,
  cycleNumber: number,
  startOffset: number,
  remarks: string | null,
): FieldIrrigation {
  const startDate = clampToSeason(season, addDays(season.startDate, startOffset))
  const endDate = clampToSeason(season, addDays(startDate, 2))
  const stamp = `${startDate}T08:00:00.000Z`
  return {
    id: `irrigation-${season.id}-${field.id}-${cycleNumber}`,
    farmingSeasonId: season.id,
    field: irrigationFieldFrom(field),
    cycleNumber,
    startDate,
    endDate: endDate < startDate ? startDate : endDate,
    remarks,
    mediaUrls: [],
    createdBy: CREATED_BY,
    createdAt: stamp,
    updatedAt: stamp,
  }
}

function seedSeason(season: Season, fields: ReadonlyArray<FarmerField>) {
  if (seeded.has(season.id)) return
  const rows: FieldIrrigation[] = []
  fields.slice(0, 8).forEach((field, index) => {
    rows.push(sampleRow(season, field, 1, 18 + index, index % 2 === 0 ? 'First watering of the season.' : null))
    if (index < 3) {
      rows.push(sampleRow(season, field, 2, 40 + index, null))
    }
  })
  seeded.set(season.id, rows)
}

function applyStore(seasonId: string, rows: FieldIrrigation[]) {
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

function requireField(fields: ReadonlyArray<FarmerField>, fieldId: string) {
  const field = fields.find((entry) => entry.id === fieldId)
  if (!field) throw new Error('Choose a field from this season.')
  return field
}

function requireUniqueCycle(
  seasonId: string,
  fieldId: string,
  cycleNumber: number,
  exceptId?: string,
) {
  const taken = allRows(seasonId).some(
    (row) => row.field.id === fieldId && row.cycleNumber === cycleNumber && row.id !== exceptId,
  )
  if (taken) throw new Error(`Cycle ${cycleNumber} is already recorded on this field.`)
}

function findIrrigation(seasonId: string, irrigationId: string) {
  const row = allRows(seasonId).find((entry) => entry.id === irrigationId)
  if (!row) throw new Error('That irrigation is no longer on the list.')
  return row
}

/** Sample irrigations for the season, attached to the live field list. */
export function listSampleIrrigations(season: Season, fields: ReadonlyArray<FarmerField>) {
  seedSeason(season, fields)
  return allRows(season.id)
}

export function nextIrrigationCycle(irrigations: ReadonlyArray<FieldIrrigation>, fieldId: string) {
  const highest = irrigations
    .filter((row) => row.field.id === fieldId)
    .reduce((max, row) => Math.max(max, row.cycleNumber), 0)
  return highest + 1
}

export function createSampleIrrigation(
  season: Season,
  fields: ReadonlyArray<FarmerField>,
  body: CreateFieldIrrigationBody,
) {
  seedSeason(season, fields)
  const field = requireField(fields, body.fieldId)
  requireUniqueCycle(season.id, field.id, body.cycleNumber)
  const now = new Date().toISOString()
  const irrigation: FieldIrrigation = {
    id: `irrigation-${crypto.randomUUID()}`,
    farmingSeasonId: season.id,
    field: irrigationFieldFrom(field),
    cycleNumber: body.cycleNumber,
    startDate: body.startDate,
    endDate: body.endDate,
    remarks: body.remarks,
    mediaUrls: body.mediaUrls,
    createdBy: CREATED_BY,
    createdAt: now,
    updatedAt: now,
  }
  created.set(season.id, [irrigation, ...(created.get(season.id) ?? [])])
  return irrigation
}

export function updateSampleIrrigation(
  season: Season,
  irrigationId: string,
  changes: UpdateFieldIrrigationBody,
) {
  const current = findIrrigation(season.id, irrigationId)
  const cycleNumber = changes.cycleNumber ?? current.cycleNumber
  requireUniqueCycle(season.id, current.field.id, cycleNumber, current.id)
  const updated: FieldIrrigation = {
    ...current,
    cycleNumber,
    startDate: changes.startDate ?? current.startDate,
    endDate: changes.endDate ?? current.endDate,
    remarks: changes.remarks === undefined ? current.remarks : changes.remarks,
    mediaUrls: changes.mediaUrls ?? current.mediaUrls,
    updatedAt: new Date().toISOString(),
  }
  const createdRows = created.get(season.id)
  if (createdRows?.some((row) => row.id === irrigationId)) {
    created.set(
      season.id,
      createdRows.map((row) => (row.id === irrigationId ? updated : row)),
    )
  } else {
    overrides.set(irrigationId, updated)
  }
  return updated
}

export function deleteSampleIrrigation(season: Season, irrigationId: string) {
  const irrigation = findIrrigation(season.id, irrigationId)
  const createdRows = created.get(season.id)
  if (createdRows?.some((row) => row.id === irrigationId)) {
    created.set(
      season.id,
      createdRows.filter((row) => row.id !== irrigationId),
    )
  } else {
    deleted.add(irrigationId)
    overrides.delete(irrigationId)
  }
  return irrigation
}
