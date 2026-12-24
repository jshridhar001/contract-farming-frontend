import {
  findSampleField,
  listSampleFields,
  SAMPLE_FIELD_FARMERS,
} from '@/features/fields/api/mock-data'
import type { FarmerField } from '@/features/fields/api/types'
import type {
  CreateFieldPlantationBody,
  FieldPlantation,
  PlantationContract,
  PlantationField,
  UpdateFieldPlantationBody,
} from './types'

const named = (id: string, name: string) => ({ id, name })

/** Names match the sample dispatches, so the overview can compare them. */
const VARIETIES = {
  b101: named('B101', 'B101'),
  himalini: named('Himalini', 'Himalini'),
  santana: named('Santana', 'Santana'),
} as const

const SIZES = {
  santana3040: named('30-40', '30-40'),
  b1014045: named('40-45', '40-45'),
  himalini4045: named('40-45', '40-45'),
  santana4052: named('40-52', '40-52'),
  b1014550: named('45-50', '45-50'),
  santana5260: named('52-60', '52-60'),
} as const

const CREATED_BY = named('user-head-office', 'Head Office')

const FARMER_IDS = new Set(SAMPLE_FIELD_FARMERS.map((farmer) => farmer.id))

const overrides = new Map<string, FieldPlantation>()
const created = new Map<string, FieldPlantation[]>()
const deleted = new Set<string>()

/**
 * Sample contracts keyed to sample farmers. Live contracts use live farmer ids,
 * so they would not match this UI-only field list.
 */
export const SAMPLE_PLANTATION_CONTRACTS: PlantationContract[] = [
  {
    id: 'contract-acre-101-santana',
    unit: 'ACRES',
    farmerId: 'farmer-101',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana4052,
    quantity: 10,
    contractDate: '2026-08-04',
  },
  {
    id: 'contract-bag-102-b101',
    unit: 'BAGS',
    farmerId: 'farmer-102',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014550,
    quantity: 160,
    contractDate: '2026-08-06',
  },
  {
    id: 'contract-acre-118-himalini',
    unit: 'ACRES',
    farmerId: 'farmer-118',
    variety: VARIETIES.himalini,
    seedSize: SIZES.himalini4045,
    quantity: 4.5,
    contractDate: '2026-08-10',
  },
  {
    id: 'contract-acre-118-santana',
    unit: 'ACRES',
    farmerId: 'farmer-118',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana3040,
    quantity: 5.81,
    contractDate: '2026-08-12',
  },
  {
    id: 'contract-acre-124-santana',
    unit: 'ACRES',
    farmerId: 'farmer-124',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana5260,
    quantity: 5.2,
    contractDate: '2026-08-14',
  },
  {
    id: 'contract-acre-131-santana',
    unit: 'ACRES',
    farmerId: 'farmer-131',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana4052,
    quantity: 5.53,
    contractDate: '2026-08-16',
  },
  {
    id: 'contract-acre-140-b101',
    unit: 'ACRES',
    farmerId: 'farmer-140',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014045,
    quantity: 8,
    contractDate: '2026-08-18',
  },
  {
    id: 'contract-bag-152-santana',
    unit: 'BAGS',
    farmerId: 'farmer-152',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana3040,
    quantity: 125,
    contractDate: '2026-08-20',
  },
  {
    id: 'contract-acre-167-b101',
    unit: 'ACRES',
    farmerId: 'farmer-167',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014550,
    quantity: 10.25,
    contractDate: '2026-08-22',
  },
]

const CONTRACTS = Object.fromEntries(
  SAMPLE_PLANTATION_CONTRACTS.map((contract) => [contract.id, contract]),
)

type SampleSeed = {
  id: string
  fieldId: string
  variety: (typeof VARIETIES)[keyof typeof VARIETIES]
  seedSize: (typeof SIZES)[keyof typeof SIZES]
  contractId: string | null
  bags: number
  acresPlanted: number
  startDate: string
  endDate: string | null
  remarks: string | null
  day: string
}

/**
 * Sowings on some sample fields. Tubewell field, Village road, West parcel,
 * Hill slope and Seed plot stay unplanted so Add can pick them.
 * Quantities are set so the overview shows fully planted, still to plant,
 * received but not planted, and planted more than dispatched.
 */
const SEEDS: SampleSeed[] = [
  {
    id: 'plantation-1',
    fieldId: 'field-1',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana4052,
    contractId: 'contract-acre-101-santana',
    bags: 380,
    acresPlanted: 8.5,
    startDate: '2026-10-08',
    endDate: null,
    remarks: null,
    day: '10-08',
  },
  {
    id: 'plantation-2',
    fieldId: 'field-2',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014550,
    contractId: null,
    bags: 40,
    acresPlanted: 1.2,
    startDate: '2026-10-18',
    endDate: null,
    remarks: 'Trial strip along the canal side.',
    day: '10-18',
  },
  {
    id: 'plantation-4',
    fieldId: 'field-4',
    variety: VARIETIES.himalini,
    seedSize: SIZES.himalini4045,
    contractId: 'contract-acre-118-himalini',
    bags: 135,
    acresPlanted: 4.5,
    startDate: '2026-10-10',
    endDate: null,
    remarks: null,
    day: '10-10',
  },
  {
    id: 'plantation-4b',
    fieldId: 'field-4',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana3040,
    contractId: 'contract-acre-118-santana',
    bags: 100,
    acresPlanted: 4,
    startDate: '2026-10-19',
    endDate: null,
    remarks: null,
    day: '10-19',
  },
  {
    id: 'plantation-6',
    fieldId: 'field-6',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana5260,
    contractId: 'contract-acre-124-santana',
    bags: 280,
    acresPlanted: 3.25,
    startDate: '2026-10-12',
    endDate: null,
    remarks: null,
    day: '10-12',
  },
  {
    id: 'plantation-7',
    fieldId: 'field-7',
    variety: VARIETIES.santana,
    seedSize: SIZES.santana4052,
    contractId: 'contract-acre-131-santana',
    bags: 210,
    acresPlanted: 5.53,
    startDate: '2026-10-14',
    endDate: null,
    remarks: null,
    day: '10-14',
  },
  {
    id: 'plantation-8',
    fieldId: 'field-8',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014045,
    contractId: 'contract-acre-140-b101',
    bags: 200,
    acresPlanted: 7.4,
    startDate: '2026-10-16',
    endDate: '2026-12-20',
    remarks: 'Harvested early for table stock.',
    day: '10-16',
  },
  {
    id: 'plantation-11',
    fieldId: 'field-11',
    variety: VARIETIES.b101,
    seedSize: SIZES.b1014550,
    contractId: 'contract-acre-167-b101',
    bags: 450,
    acresPlanted: 10.25,
    startDate: '2026-10-20',
    endDate: null,
    remarks: null,
    day: '10-20',
  },
]

const fieldSnapshot = (field: FarmerField): PlantationField => ({
  id: field.id,
  name: field.name,
  acres: field.acres,
  farmer: field.farmer,
  assignedOfficer: field.assignedOfficer,
})

const liveField = (
  farmingSeasonId: string,
  startYear: number,
  snapshot: PlantationField,
): PlantationField => {
  const field = findSampleField(farmingSeasonId, startYear, snapshot.id)
  return field ? fieldSnapshot(field) : snapshot
}

const seedPlantations = (farmingSeasonId: string, startYear: number): FieldPlantation[] => {
  if (startYear !== 2026) return []

  const fields = Object.fromEntries(
    listSampleFields(farmingSeasonId, startYear).map((field) => [field.id, field]),
  )

  return SEEDS.flatMap((seed) => {
    const field = fields[seed.fieldId]
    if (!field || deleted.has(seed.id)) return []
    const createdAt = `${startYear}-${seed.day}T09:30:00+05:30`
    const contract = seed.contractId ? CONTRACTS[seed.contractId] : undefined
    return [
      {
        id: seed.id,
        farmingSeasonId,
        field: fieldSnapshot(field),
        variety: seed.variety,
        seedSize: seed.seedSize,
        contract: contract ? { id: contract.id, unit: contract.unit } : null,
        bags: seed.bags,
        acresPlanted: seed.acresPlanted,
        startDate: seed.startDate,
        endDate: seed.endDate,
        remarks: seed.remarks,
        mediaUrls: [],
        createdBy: CREATED_BY,
        createdAt,
        updatedAt: createdAt,
      },
    ]
  })
}

const applyOverride = (row: FieldPlantation) => overrides.get(row.id) ?? row

const plantationsOf = (farmingSeasonId: string, startYear: number) =>
  [
    ...(created.get(farmingSeasonId) ?? []),
    ...seedPlantations(farmingSeasonId, startYear).map(applyOverride),
  ].map((row) => ({
    ...row,
    field: liveField(farmingSeasonId, startYear, row.field),
  }))

const namesMatch = (left: string, right: string) =>
  left.trim().toLowerCase() === right.trim().toLowerCase()

/** Same variety id or name, and the same size when the contract names one. */
export function contractFitsPlantation(
  contract: PlantationContract,
  variety: { id: string; name: string },
  seedSize: { id: string; name: string },
) {
  const varietyOk =
    contract.variety.id === variety.id || namesMatch(contract.variety.name, variety.name)
  if (!varietyOk) return false
  if (!contract.seedSize) return true
  return contract.seedSize.id === seedSize.id || namesMatch(contract.seedSize.name, seedSize.name)
}

function requireField(farmingSeasonId: string, startYear: number, fieldId: string) {
  const field = findSampleField(farmingSeasonId, startYear, fieldId)
  if (!field) throw new Error('Choose a field from this season.')
  return field
}

/** Keep a stored contract only while it still matches the sowing. */
function matchingContract(
  contractId: string | null,
  farmerId: string,
  variety: { id: string; name: string },
  seedSize: { id: string; name: string },
) {
  if (!contractId) return null
  const contract = CONTRACTS[contractId]
  if (!contract || contract.farmerId !== farmerId) return null
  if (!contractFitsPlantation(contract, variety, seedSize)) return null
  return { id: contract.id, unit: contract.unit }
}

function assertSowing(field: FarmerField, bags: number, acresPlanted: number, startDate: string, endDate: string | null) {
  if (!Number.isInteger(bags) || bags <= 0) throw new Error('Bags must be a whole number greater than 0.')
  if (!(acresPlanted > 0)) throw new Error('Acres planted must be more than 0.')
  if (acresPlanted > field.acres) {
    throw new Error(`Acres planted cannot exceed the field’s ${field.acres} acres.`)
  }
  if (endDate && endDate < startDate) throw new Error('End date must be on or after the start date.')
}

export function listSamplePlantationContracts(farmerId: string): PlantationContract[] {
  if (!FARMER_IDS.has(farmerId)) return []
  return SAMPLE_PLANTATION_CONTRACTS.filter((contract) => contract.farmerId === farmerId)
}

export function findSamplePlantationContract(contractId: string): PlantationContract | null {
  return CONTRACTS[contractId] ?? null
}

/** Plantations of a season, newest first. */
export function listSamplePlantations(
  farmingSeasonId: string,
  startYear: number,
): FieldPlantation[] {
  return plantationsOf(farmingSeasonId, startYear).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export function findSamplePlantation(
  farmingSeasonId: string,
  startYear: number,
  plantationId: string,
): FieldPlantation | null {
  return plantationsOf(farmingSeasonId, startYear).find((row) => row.id === plantationId) ?? null
}

export function createSamplePlantation(
  body: CreateFieldPlantationBody,
  startYear: number,
): FieldPlantation {
  const field = requireField(body.farmingSeasonId, startYear, body.fieldId)
  assertSowing(field, body.bags, body.acresPlanted, body.startDate, body.endDate)
  const variety = { id: body.varietyId, name: body.varietyId }
  const seedSize = { id: body.seedSizeId, name: body.seedSizeId }

  const now = new Date().toISOString()
  const plantation: FieldPlantation = {
    id: crypto.randomUUID(),
    farmingSeasonId: body.farmingSeasonId,
    field: fieldSnapshot(field),
    variety,
    seedSize,
    contract: null,
    bags: body.bags,
    acresPlanted: body.acresPlanted,
    startDate: body.startDate,
    endDate: body.endDate,
    remarks: body.remarks,
    mediaUrls: body.mediaUrls,
    createdBy: CREATED_BY,
    createdAt: now,
    updatedAt: now,
  }
  created.set(body.farmingSeasonId, [plantation, ...(created.get(body.farmingSeasonId) ?? [])])
  return plantation
}

export function updateSamplePlantation(
  plantation: FieldPlantation,
  changes: UpdateFieldPlantationBody,
  startYear: number,
): FieldPlantation {
  const field = requireField(plantation.farmingSeasonId, startYear, plantation.field.id)
  const variety = changes.varietyId
    ? { id: changes.varietyId, name: changes.varietyId }
    : plantation.variety
  const seedSize = changes.seedSizeId
    ? { id: changes.seedSizeId, name: changes.seedSizeId }
    : plantation.seedSize
  const bags = changes.bags ?? plantation.bags
  const acresPlanted = changes.acresPlanted ?? plantation.acresPlanted
  const startDate = changes.startDate ?? plantation.startDate
  const endDate = changes.endDate === undefined ? plantation.endDate : changes.endDate

  assertSowing(field, bags, acresPlanted, startDate, endDate)
  const contract = matchingContract(null, field.farmer.id, variety, seedSize)

  const updated: FieldPlantation = {
    ...plantation,
    field: fieldSnapshot(field),
    variety,
    seedSize,
    contract,
    bags,
    acresPlanted,
    startDate,
    endDate,
    remarks: changes.remarks === undefined ? plantation.remarks : changes.remarks,
    mediaUrls: changes.mediaUrls ?? plantation.mediaUrls,
    updatedAt: new Date().toISOString(),
  }

  const createdRows = created.get(plantation.farmingSeasonId)
  if (createdRows?.some((row) => row.id === plantation.id)) {
    created.set(
      plantation.farmingSeasonId,
      createdRows.map((row) => (row.id === plantation.id ? updated : row)),
    )
  } else {
    overrides.set(plantation.id, updated)
  }
  return updated
}

export function deleteSamplePlantation(
  farmingSeasonId: string,
  startYear: number,
  plantationId: string,
): FieldPlantation {
  const plantation = findSamplePlantation(farmingSeasonId, startYear, plantationId)
  if (!plantation) throw new Error('That plantation is no longer on the list.')

  const createdRows = created.get(farmingSeasonId)
  if (createdRows?.some((row) => row.id === plantationId)) {
    created.set(
      farmingSeasonId,
      createdRows.filter((row) => row.id !== plantationId),
    )
  } else {
    deleted.add(plantationId)
    overrides.delete(plantationId)
  }
  return plantation
}
