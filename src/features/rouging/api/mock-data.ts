import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import type {
  CreateFieldRougingBody,
  FieldRouging,
  RougingPlantation,
  UpdateFieldRougingBody,
} from './types'

/** Production rouging rows from 2026-27. Farmer names come from the live plantation list. */
const SAMPLE_SEASON = '2026-27'

type SampleRouging = {
  id: string
  fieldId: string
  startDate: string
  endDate: string
  virusInfectedPlantsRemoved: number
  offVarietyPlantsRemoved: number
  remarks: string | null
  mediaUrls: string[]
  createdBy: { id: string; name: string }
  createdAt: string
  updatedAt: string
}

const SAMPLE_ROUGINGS: SampleRouging[] = [
  {
    id: 'cebf0b6a-871c-435c-bc2b-279c7358f970',
    fieldId: 'ff5970e1-b8fa-48c0-8617-ecf79e6d750d',
    startDate: '2026-11-04',
    endDate: '2026-11-04',
    virusInfectedPlantsRemoved: 42,
    offVarietyPlantsRemoved: 7,
    remarks: null,
    mediaUrls: [],
    createdBy: { id: 'mohitchamola60@gmail.com', name: 'Mohit' },
    createdAt: '2026-12-13T14:33:50.799291Z',
    updatedAt: '2026-12-13T14:33:50.799291Z',
  },
  {
    id: '9224c564-6418-4f00-bd69-065fd31725cb',
    fieldId: '01c4ca24-4e22-4b4f-afa2-c2c9609b08b7',
    startDate: '2026-11-27',
    endDate: '2026-11-27',
    virusInfectedPlantsRemoved: 2600,
    offVarietyPlantsRemoved: 325,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShF2vm1t3rOj5ouA96p0MDiZayGbYecLExIgNKS',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:05:01.051488Z',
    updatedAt: '2026-12-04T14:05:01.051488Z',
  },
  {
    id: '048b0338-e478-4970-b863-2e013e091c93',
    fieldId: '622703bf-7fc9-4cb1-9c26-16965b34de3c',
    startDate: '2026-11-27',
    endDate: '2026-11-27',
    virusInfectedPlantsRemoved: 200,
    offVarietyPlantsRemoved: 48,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShFhsF6sW2cXP5QunsvygMoARdL7ZHUxVEIlqia',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:07:22.382119Z',
    updatedAt: '2026-12-04T14:07:22.382119Z',
  },
  {
    id: '1bb85c4b-fef8-4b9f-bb0b-67d517bcdf65',
    fieldId: 'ccfc2002-4203-4f63-9ce5-3f1b3ae9d567',
    startDate: '2026-11-27',
    endDate: '2026-11-27',
    virusInfectedPlantsRemoved: 350,
    offVarietyPlantsRemoved: 85,
    remarks: null,
    mediaUrls: [],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:08:45.484587Z',
    updatedAt: '2026-12-04T14:08:45.484587Z',
  },
  {
    id: '6d33a4c1-c7db-41f4-a846-5e81859287ec',
    fieldId: '20ef899e-75bf-4fac-9099-1b4bf8f0a08b',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    virusInfectedPlantsRemoved: 170,
    offVarietyPlantsRemoved: 85,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShF8CHDDVu5LQENZ4ja0yswPRo1Tu7HtDpMYcWl',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:10:38.507039Z',
    updatedAt: '2026-12-04T14:10:38.507039Z',
  },
  {
    id: 'c1dfd0a4-c295-4b3d-bfa0-77632bee980b',
    fieldId: '517b7888-cb6a-437c-8f63-0d05c0d03355',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    virusInfectedPlantsRemoved: 260,
    offVarietyPlantsRemoved: 60,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShFcqJmIcSE9oEBhKOGWxmLyicw8skZ4HadDCR7',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:46:26.912925Z',
    updatedAt: '2026-12-04T14:51:00.303000Z',
  },
  {
    id: 'f1d30cc2-dcc1-4ae5-bc28-3c445ada975c',
    fieldId: 'b60aa220-bc28-40c0-843e-66ee7068bdc7',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    virusInfectedPlantsRemoved: 1050,
    offVarietyPlantsRemoved: 110,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShFOcKRgHjL5Dhr3LKOa29YQncJy718FxP4pElk',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:48:05.050162Z',
    updatedAt: '2026-12-04T14:51:32.878000Z',
  },
  {
    id: 'e26e28e7-3d57-4d4b-babd-cc1e1ba2a8a0',
    fieldId: '727e1242-b147-4b72-bd6a-092b7a45c5b6',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    virusInfectedPlantsRemoved: 300,
    offVarietyPlantsRemoved: 89,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShFy4mm9zIoaTSrJ4iltQ7zBgcM3KV5HDZqsEPk',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T14:49:22.840457Z',
    updatedAt: '2026-12-04T14:49:22.840457Z',
  },
  {
    id: 'b3a24190-c23b-441b-a35e-82239955290c',
    fieldId: '36c57878-44dd-4351-b623-7eaa0333a98f',
    startDate: '2026-11-29',
    endDate: '2026-11-29',
    virusInfectedPlantsRemoved: 760,
    offVarietyPlantsRemoved: 80,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShFBH1e3l4QzqlSAWrIhdvKJMG0C1U7jZy2D5nO',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T16:15:43.446818Z',
    updatedAt: '2026-12-04T16:17:56.939000Z',
  },
  {
    id: 'c60f3715-391f-4426-82e2-2cb713c4e6c9',
    fieldId: 'be40a1f3-2859-4052-b932-0b9f7a9f95ff',
    startDate: '2026-11-29',
    endDate: '2026-11-29',
    virusInfectedPlantsRemoved: 1480,
    offVarietyPlantsRemoved: 166,
    remarks: null,
    mediaUrls: [
      'https://4ax9ac3jlk.ufs.sh/f/3qLTtafmqShF6MxV74CWNQ7wo4vKcBV3ig9ySAEPfjHJGpMz',
    ],
    createdBy: { id: 'brijeshfular@gmail.com', name: 'Birjesh Fular' },
    createdAt: '2026-12-04T16:19:51.963132Z',
    updatedAt: '2026-12-04T16:19:51.963132Z',
  },
]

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

function sampleRow(season: Season, plantation: FieldPlantation, sample: SampleRouging): FieldRouging {
  return {
    id: sample.id,
    farmingSeasonId: season.id,
    plantation: rougingPlantationFrom(plantation),
    startDate: sample.startDate,
    endDate: sample.endDate,
    virusInfectedPlantsRemoved: sample.virusInfectedPlantsRemoved,
    offVarietyPlantsRemoved: sample.offVarietyPlantsRemoved,
    remarks: sample.remarks,
    mediaUrls: sample.mediaUrls,
    createdBy: sample.createdBy,
    createdAt: sample.createdAt,
    updatedAt: sample.updatedAt,
  }
}

function seedSeason(season: Season, plantations: ReadonlyArray<FieldPlantation>) {
  if (seeded.has(season.id)) return
  if (season.name !== SAMPLE_SEASON) {
    seeded.set(season.id, [])
    return
  }
  const byField = new Map(plantations.map((plantation) => [plantation.field.id, plantation]))
  seeded.set(
    season.id,
    SAMPLE_ROUGINGS.flatMap((sample) => {
      const plantation = byField.get(sample.fieldId)
      return plantation ? [sampleRow(season, plantation, sample)] : []
    }),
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
