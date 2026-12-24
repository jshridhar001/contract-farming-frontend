import { samplePlotGeoLocation } from '../lib/sample-plots'
import type {
  CreateFarmerFieldBody,
  FarmerField,
  FieldFarmer,
  FieldOfficer,
  UpdateFarmerFieldBody,
} from './types'

const named = (id: string, name: string) => ({ id, name })

const farmer = (
  id: string,
  name: string,
  accountNumber: string,
  family: string,
  station: string,
  village: string,
): FieldFarmer => ({
  id,
  name,
  accountNumber,
  family: named(`family-${family.toLowerCase()}`, family),
  station: named(`station-${station.toLowerCase()}`, station),
  village: named(`village-${village.toLowerCase()}`, village),
})

/** Contracted farmers the add-field form can pick from, until the roster is wired in. */
export const SAMPLE_FIELD_FARMERS: FieldFarmer[] = [
  farmer('farmer-101', 'Gurpreet Singh', '101', 'Sandhu', 'Jalandhar', 'Kartarpur'),
  farmer('farmer-102', 'Harjit Singh', '102', 'Sandhu', 'Jalandhar', 'Kartarpur'),
  farmer('farmer-118', 'Balwinder Kaur', '118', 'Gill', 'Hoshiarpur', 'Garhshankar'),
  farmer('farmer-124', 'Manpreet Singh', '124', 'Dhaliwal', 'Kapurthala', 'Phagwara'),
  farmer('farmer-131', 'Sukhdev Singh', '131', 'Dhaliwal', 'Kapurthala', 'Phagwara'),
  farmer('farmer-140', 'Jaswant Singh', '140', 'Grewal', 'Ludhiana', 'Samrala'),
  farmer('farmer-152', 'Rajinder Kumar', '152', 'Sharma', 'Hoshiarpur', 'Dasuya'),
  farmer('farmer-167', 'Paramjit Singh', '167', 'Brar', 'Moga', 'Baghapurana'),
]

export const SAMPLE_FIELD_OFFICERS: FieldOfficer[] = [
  named('officer-amar', 'Amarjit Singh'),
  named('officer-baljit', 'Baljit Kaur'),
  named('officer-harpreet', 'Harpreet Singh'),
  named('officer-navjot', 'Navjot Singh'),
]

const FARMERS = Object.fromEntries(SAMPLE_FIELD_FARMERS.map((entry) => [entry.id, entry]))
const OFFICERS = Object.fromEntries(SAMPLE_FIELD_OFFICERS.map((entry) => [entry.id, entry]))
const CREATED_BY = named('user-head-office', 'Head Office')

const overrides = new Map<string, FarmerField>()
const created = new Map<string, FarmerField[]>()

type SampleSeed = {
  id: string
  farmerId: keyof typeof FARMERS
  name: string
  acres: number
  officerId: keyof typeof OFFICERS
  geoLocation: string | null
  day: string
}

/** Enough rows for search, grouping and the first page of the table. */
const SEEDS: SampleSeed[] = [
  {
    id: 'field-1',
    farmerId: 'farmer-101',
    name: 'Home plot',
    acres: 8.5,
    officerId: 'officer-amar',
    geoLocation: samplePlotGeoLocation(31.326, 75.5762, 8.5, 'Home plot'),
    day: '08-12',
  },
  {
    id: 'field-2',
    farmerId: 'farmer-101',
    name: 'Canal side',
    acres: 4.25,
    officerId: 'officer-baljit',
    geoLocation: samplePlotGeoLocation(31.3312, 75.581, 4.25, 'Canal side'),
    day: '08-14',
  },
  {
    id: 'field-3',
    farmerId: 'farmer-102',
    name: 'Tubewell field',
    acres: 6,
    officerId: 'officer-amar',
    geoLocation: null,
    day: '08-18',
  },
  {
    id: 'field-4',
    farmerId: 'farmer-118',
    name: 'North block',
    acres: 12.75,
    officerId: 'officer-harpreet',
    geoLocation: samplePlotGeoLocation(31.5143, 75.9115, 12.75, 'North block'),
    day: '08-21',
  },
  {
    id: 'field-5',
    farmerId: 'farmer-124',
    name: 'Village road',
    acres: 5.5,
    officerId: 'officer-navjot',
    geoLocation: null,
    day: '08-22',
  },
  {
    id: 'field-6',
    farmerId: 'farmer-124',
    name: 'Rear plot',
    acres: 3.25,
    officerId: 'officer-navjot',
    geoLocation: samplePlotGeoLocation(31.224, 75.7708, 3.25, 'Rear plot'),
    day: '08-23',
  },
  {
    id: 'field-7',
    farmerId: 'farmer-131',
    name: 'Main holding',
    acres: 9,
    officerId: 'officer-baljit',
    geoLocation: null,
    day: '08-25',
  },
  {
    id: 'field-8',
    farmerId: 'farmer-140',
    name: 'East parcel',
    acres: 7.4,
    officerId: 'officer-harpreet',
    geoLocation: samplePlotGeoLocation(30.901, 75.8573, 7.4, 'East parcel'),
    day: '08-27',
  },
  {
    id: 'field-9',
    farmerId: 'farmer-140',
    name: 'West parcel',
    acres: 4.1,
    officerId: 'officer-amar',
    geoLocation: null,
    day: '08-28',
  },
  {
    id: 'field-10',
    farmerId: 'farmer-152',
    name: 'Hill slope',
    acres: 2.8,
    officerId: 'officer-harpreet',
    geoLocation: samplePlotGeoLocation(31.809, 75.652, 2.8, 'Hill slope'),
    day: '09-02',
  },
  {
    id: 'field-11',
    farmerId: 'farmer-167',
    name: 'Canal bank',
    acres: 10.25,
    officerId: 'officer-navjot',
    geoLocation: null,
    day: '09-04',
  },
  {
    id: 'field-12',
    farmerId: 'farmer-167',
    name: 'Seed plot',
    acres: 3.5,
    officerId: 'officer-baljit',
    geoLocation: samplePlotGeoLocation(30.8165, 75.1717, 3.5, 'Seed plot'),
    day: '09-06',
  },
]

const seedFields = (farmingSeasonId: string, startYear: number): FarmerField[] => {
  // Sample parcels belong to the current programme year; other seasons start empty.
  if (startYear !== 2026) return []

  return SEEDS.map((seed) => {
    const createdAt = `${startYear}-${seed.day}T09:30:00+05:30`
    return {
      id: seed.id,
      farmingSeasonId,
      farmer: FARMERS[seed.farmerId],
      name: seed.name,
      geoLocation: seed.geoLocation,
      acres: seed.acres,
      assignedOfficer: OFFICERS[seed.officerId],
      createdBy: CREATED_BY,
      createdAt,
      updatedAt: createdAt,
    }
  })
}

const applyOverride = (field: FarmerField) => overrides.get(field.id) ?? field

const fieldsOf = (farmingSeasonId: string, startYear: number) => [
  ...(created.get(farmingSeasonId) ?? []),
  ...seedFields(farmingSeasonId, startYear).map(applyOverride),
]

const nameTaken = (
  farmingSeasonId: string,
  startYear: number,
  farmerId: string,
  name: string,
  exceptId?: string,
) =>
  fieldsOf(farmingSeasonId, startYear).some(
    (field) =>
      field.farmer.id === farmerId &&
      field.id !== exceptId &&
      field.name.trim().toLowerCase() === name.trim().toLowerCase(),
  )

export const listSampleFieldFarmers = () => SAMPLE_FIELD_FARMERS

export const listSampleFieldOfficers = () => SAMPLE_FIELD_OFFICERS

/** Fields of a season, newest first. */
export function listSampleFields(farmingSeasonId: string, startYear: number): FarmerField[] {
  return fieldsOf(farmingSeasonId, startYear).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function findSampleField(
  farmingSeasonId: string,
  startYear: number,
  fieldId: string,
): FarmerField | null {
  return fieldsOf(farmingSeasonId, startYear).find((field) => field.id === fieldId) ?? null
}

export function createSampleField(
  body: CreateFarmerFieldBody,
  startYear: number,
): FarmerField {
  const farmerRecord = FARMERS[body.farmerId]
  const officer = OFFICERS[body.assignedOfficerId]
  if (!farmerRecord) throw new Error('Choose a contracted farmer.')
  if (!officer) throw new Error('Choose a field officer.')
  if (nameTaken(body.farmingSeasonId, startYear, body.farmerId, body.name)) {
    throw new Error(`${farmerRecord.name} already has a field named “${body.name.trim()}” this season.`)
  }

  const now = new Date().toISOString()
  const field: FarmerField = {
    id: crypto.randomUUID(),
    farmingSeasonId: body.farmingSeasonId,
    farmer: farmerRecord,
    name: body.name.trim(),
    geoLocation: body.geoLocation,
    acres: body.acres,
    assignedOfficer: officer,
    createdBy: CREATED_BY,
    createdAt: now,
    updatedAt: now,
  }
  created.set(body.farmingSeasonId, [field, ...(created.get(body.farmingSeasonId) ?? [])])
  return field
}

export function updateSampleField(
  field: FarmerField,
  changes: UpdateFarmerFieldBody,
  startYear: number,
): FarmerField {
  const nextName = changes.name?.trim() ?? field.name
  const officerId = changes.assignedOfficerId ?? field.assignedOfficer.id
  const officer = OFFICERS[officerId]
  if (!officer) throw new Error('Choose a field officer.')
  if (nameTaken(field.farmingSeasonId, startYear, field.farmer.id, nextName, field.id)) {
    throw new Error(`${field.farmer.name} already has a field named “${nextName}” this season.`)
  }

  const updated: FarmerField = {
    ...field,
    name: nextName,
    geoLocation: changes.geoLocation === undefined ? field.geoLocation : changes.geoLocation,
    acres: changes.acres ?? field.acres,
    assignedOfficer: officer,
    updatedAt: new Date().toISOString(),
  }

  const createdRows = created.get(field.farmingSeasonId)
  if (createdRows?.some((row) => row.id === field.id)) {
    created.set(
      field.farmingSeasonId,
      createdRows.map((row) => (row.id === field.id ? updated : row)),
    )
  } else {
    overrides.set(field.id, updated)
  }
  return updated
}
