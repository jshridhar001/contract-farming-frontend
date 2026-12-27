import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { addDays, dueSprayRow, openSprayRow, openVisitRow, todayKey } from '../lib/schedule'
import type {
  LateBlightSeen,
  RecordFollowUpBody,
  RecordSprayDoneBody,
  RecordSprayVisitBody,
  SprayProgramme,
  SprayScheduleRow,
} from './types'

const CREATED_BY = { id: 'user-head-office', name: 'Head Office' }

const programmes = new Map<string, SprayProgramme[]>()

function clampToSeason(season: Season, isoDate: string) {
  if (isoDate < season.startDate) return season.startDate
  if (isoDate > season.endDate) return season.endDate
  return isoDate
}

function row(
  programmeId: string,
  number: number,
  dueStart: string,
  dueEnd: string,
  work: string,
  kind: SprayScheduleRow['kind'],
  extras: Partial<Pick<SprayScheduleRow, 'dateDone' | 'blightSeen' | 'conditional'>> = {},
): SprayScheduleRow {
  return {
    id: `${programmeId}-row-${number}`,
    number,
    dueStart,
    dueEnd,
    dateDone: extras.dateDone ?? null,
    work,
    kind,
    blightSeen: extras.blightSeen ?? null,
    conditional: extras.conditional ?? false,
  }
}

/**
 * Late-blight calendar from the spraying sheet: three sprays, a field visit,
 * then a spray that waits until the visit says the last round held.
 * Offsets are from today so one programme is always due today in this preview.
 */
function scheduleFor(
  season: Season,
  programmeId: string,
  progress: 'due-today' | 'caught-up' | 'behind',
): SprayScheduleRow[] {
  const today = todayKey()
  const d = (offset: number) => clampToSeason(season, addDays(today, offset))

  if (progress === 'caught-up') {
    return [
      row(programmeId, 1, d(-22), d(-22), 'M-45', 'SPRAY', { dateDone: d(-22), blightSeen: 'NONE' }),
      row(programmeId, 2, d(-15), d(-15), 'Antracol', 'SPRAY', {
        dateDone: d(-15),
        blightSeen: 'NONE',
      }),
      row(programmeId, 3, d(-8), d(-8), 'Curzate M8', 'SPRAY', {
        dateDone: d(-8),
        blightSeen: 'NONE',
      }),
      row(programmeId, 4, d(-4), d(-4), 'Field visit', 'FIELD_VISIT', {
        dateDone: d(-4),
        blightSeen: 'NONE',
      }),
      row(programmeId, 5, d(3), d(5), 'M-45', 'SPRAY'),
    ]
  }

  if (progress === 'behind') {
    return [
      row(programmeId, 1, d(-20), d(-20), 'M-45', 'SPRAY', { dateDone: d(-19), blightSeen: 'NONE' }),
      row(programmeId, 2, d(-12), d(-12), 'Antracol', 'SPRAY'),
      row(programmeId, 3, d(-5), d(-5), 'Curzate M8', 'SPRAY'),
      row(programmeId, 4, d(2), d(2), 'Field visit', 'FIELD_VISIT'),
      row(programmeId, 5, d(3), d(5), 'M-45', 'SPRAY', { conditional: true }),
    ]
  }

  return [
    row(programmeId, 1, d(-15), d(-15), 'M-45', 'SPRAY', { dateDone: d(-15), blightSeen: 'NONE' }),
    row(programmeId, 2, d(-8), d(-8), 'Antracol', 'SPRAY', { dateDone: d(-8), blightSeen: 'NONE' }),
    row(programmeId, 3, d(-4), d(-4), 'Curzate M8', 'SPRAY', {
      dateDone: d(-4),
      blightSeen: 'FEW_PLANTS',
    }),
    row(programmeId, 4, d(0), d(0), 'Field visit', 'FIELD_VISIT'),
    row(programmeId, 5, d(1), d(3), 'M-45', 'SPRAY', { conditional: true }),
  ]
}

function progressFor(index: number): 'due-today' | 'caught-up' | 'behind' {
  if (index === 0) return 'due-today'
  if (index % 3 === 1) return 'behind'
  return 'caught-up'
}

function seedSeason(season: Season, plantations: ReadonlyArray<FieldPlantation>) {
  if (programmes.has(season.id)) return
  const rows = plantations.map((plantation, index) => {
    const id = plantation.id
    return {
      id,
      farmingSeasonId: season.id,
      plantation,
      rows: scheduleFor(season, id, progressFor(index)),
      sprays: [],
      followUps: [],
      visits: [],
    } satisfies SprayProgramme
  })
  programmes.set(season.id, rows)
}

function requireProgramme(seasonId: string, programmeId: string) {
  const programme = programmes.get(seasonId)?.find((entry) => entry.id === programmeId)
  if (!programme) throw new Error('That spray programme is no longer on the list.')
  return programme
}

function replaceProgramme(seasonId: string, next: SprayProgramme) {
  const current = programmes.get(seasonId) ?? []
  programmes.set(
    seasonId,
    current.map((entry) => (entry.id === next.id ? next : entry)),
  )
  return next
}

function markRow(
  programme: SprayProgramme,
  rowId: string,
  dateDone: string,
  blightSeen: LateBlightSeen | null,
) {
  return programme.rows.map((entry) =>
    entry.id === rowId ? { ...entry, dateDone, blightSeen } : entry,
  )
}

/** Sample spray programmes for the season, one per live plantation. */
export function listSampleSprayProgrammes(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
) {
  seedSeason(season, plantations)
  return programmes.get(season.id) ?? []
}

export function getSampleSprayProgramme(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  programmeId: string,
) {
  seedSeason(season, plantations)
  return requireProgramme(season.id, programmeId)
}

export function recordSampleSprayDone(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  body: RecordSprayDoneBody,
) {
  seedSeason(season, plantations)
  const programme = requireProgramme(season.id, body.programmeId)
  const target = dueSprayRow(programme)
  if (!target) {
    if (openVisitRow(programme)) {
      throw new Error('Record the late-blight visit before the next spray.')
    }
    throw new Error('Every spray on this schedule is already recorded.')
  }
  const now = new Date().toISOString()
  const rows = markRow(programme, target.id, body.sprayDate, body.lateBlightSeen).map((entry) =>
    entry.conditional && entry.kind === 'SPRAY' && !entry.dateDone
      ? { ...entry, conditional: false }
      : entry,
  )
  const next: SprayProgramme = {
    ...programme,
    rows,
    sprays: [
      {
        id: `spray-${crypto.randomUUID()}`,
        scheduleRowId: target.id,
        sprayDate: body.sprayDate,
        chemical: body.chemical,
        dosePerAcre: body.dosePerAcre,
        secondChemical: body.secondChemical,
        secondDosePerAcre: body.secondDosePerAcre,
        waterPerAcre: body.waterPerAcre,
        sticker: body.sticker,
        acresSprayed: body.acresSprayed,
        lateBlightSeen: body.lateBlightSeen,
        mediaUrls: body.mediaUrls,
        nextWorkDue: rows.find((entry) => !entry.dateDone)?.dueStart ?? null,
        createdBy: CREATED_BY,
        createdAt: now,
      },
      ...programme.sprays,
    ],
  }
  return replaceProgramme(season.id, next)
}

export function recordSampleFollowUp(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  body: RecordFollowUpBody,
) {
  seedSeason(season, plantations)
  const programme = requireProgramme(season.id, body.programmeId)
  const now = new Date().toISOString()
  let rows = programme.rows
  if (body.result === 'NOT_DONE' && body.newSprayDate) {
    const target = openSprayRow(programme)
    if (target) {
      rows = programme.rows.map((entry) =>
        entry.id === target.id
          ? { ...entry, dueStart: body.newSprayDate!, dueEnd: body.newSprayDate!, conditional: false }
          : entry,
      )
    }
  }
  const next: SprayProgramme = {
    ...programme,
    rows,
    followUps: [
      {
        id: `follow-up-${crypto.randomUUID()}`,
        contactDate: body.contactDate,
        contactKind: body.contactKind,
        result: body.result,
        reason: body.reason,
        newSprayDate: body.newSprayDate,
        createdBy: CREATED_BY,
        createdAt: now,
      },
      ...programme.followUps,
    ],
  }
  return replaceProgramme(season.id, next)
}

export function recordSampleSprayVisit(
  season: Season,
  plantations: ReadonlyArray<FieldPlantation>,
  body: RecordSprayVisitBody,
) {
  seedSeason(season, plantations)
  const programme = requireProgramme(season.id, body.programmeId)
  const target = openVisitRow(programme)
  if (!target) throw new Error('The late-blight visit on this schedule is already recorded.')
  const now = new Date().toISOString()
  const rows = markRow(programme, target.id, body.visitDate, body.lateBlightSeen).map((entry) => {
    if (!entry.conditional || entry.dateDone) return entry
    if (body.afterSpray === 'CONTROLLED') return { ...entry, conditional: false }
    return {
      ...entry,
      conditional: false,
      dueStart: body.visitDate,
      dueEnd: addDays(body.visitDate, 1),
    }
  })
  const next: SprayProgramme = {
    ...programme,
    rows,
    visits: [
      {
        id: `visit-${crypto.randomUUID()}`,
        scheduleRowId: target.id,
        visitDate: body.visitDate,
        lateBlightSeen: body.lateBlightSeen,
        afterSpray: body.afterSpray,
        mediaUrls: body.mediaUrls,
        createdBy: CREATED_BY,
        createdAt: now,
      },
      ...programme.visits,
    ],
  }
  return replaceProgramme(season.id, next)
}
