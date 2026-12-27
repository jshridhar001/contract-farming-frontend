import type { FieldPlantation } from '@/features/plantations/api/types'

type Ref = { id: string; name: string }

export const LATE_BLIGHT_SEEN = ['NONE', 'FEW_PLANTS', 'PATCHES', 'WHOLE_FIELD'] as const
export type LateBlightSeen = (typeof LATE_BLIGHT_SEEN)[number]

export const AFTER_SPRAY = ['CONTROLLED', 'NOT_CONTROLLED'] as const
export type AfterSpray = (typeof AFTER_SPRAY)[number]

export const FOLLOW_UP_RESULTS = ['WILL_SPRAY', 'DONE', 'NOT_DONE'] as const
export type FollowUpResult = (typeof FOLLOW_UP_RESULTS)[number]

export const FOLLOW_UP_REASONS = [
  'RAIN',
  'NO_CHEMICAL',
  'NO_LABOUR',
  'FARMER_REFUSED',
  'OTHER',
] as const
export type FollowUpReason = (typeof FOLLOW_UP_REASONS)[number]

export const CONTACT_KINDS = ['CALL', 'VISIT'] as const
export type ContactKind = (typeof CONTACT_KINDS)[number]

export const SCHEDULE_WORK_KINDS = ['SPRAY', 'FIELD_VISIT'] as const
export type ScheduleWorkKind = (typeof SCHEDULE_WORK_KINDS)[number]

export const SCHEDULE_STATUSES = [
  'DONE',
  'DUE_TODAY',
  'OVERDUE',
  'UPCOMING',
  'IF_CONTROLLED',
] as const
export type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number]

export const SPRAY_CHEMICALS = ['M-45', 'Antracol', 'Curzate M8', 'None'] as const
export type SprayChemical = (typeof SPRAY_CHEMICALS)[number]

export const SPRAY_STICKERS = ['Satkar', 'None'] as const

/** One planned spray or late-blight visit on a plantation. Filled by the system. */
export type SprayScheduleRow = {
  id: string
  number: number
  /** `YYYY-MM-DD` */
  dueStart: string
  /** `YYYY-MM-DD`, same as `dueStart` unless the work has a window. */
  dueEnd: string
  /** `YYYY-MM-DD`, or `null` while the work is still open. */
  dateDone: string | null
  work: string
  kind: ScheduleWorkKind
  blightSeen: LateBlightSeen | null
  /** The next spray waits on the late-blight visit. */
  conditional: boolean
}

export type SprayDoneRecord = {
  id: string
  scheduleRowId: string
  sprayDate: string
  chemical: string
  dosePerAcre: string
  secondChemical: string | null
  secondDosePerAcre: string | null
  waterPerAcre: string
  sticker: string | null
  acresSprayed: number
  lateBlightSeen: LateBlightSeen
  mediaUrls: string[]
  nextWorkDue: string | null
  createdBy: Ref
  createdAt: string
}

export type SprayFollowUpRecord = {
  id: string
  contactDate: string
  contactKind: ContactKind
  result: FollowUpResult
  reason: FollowUpReason | null
  newSprayDate: string | null
  createdBy: Ref
  createdAt: string
}

export type SprayVisitRecord = {
  id: string
  scheduleRowId: string
  visitDate: string
  lateBlightSeen: LateBlightSeen
  afterSpray: AfterSpray
  mediaUrls: string[]
  createdBy: Ref
  createdAt: string
}

/** Spray programme for one sowing: the system schedule plus officer entries. */
export type SprayProgramme = {
  id: string
  farmingSeasonId: string
  plantation: FieldPlantation
  rows: SprayScheduleRow[]
  sprays: SprayDoneRecord[]
  followUps: SprayFollowUpRecord[]
  visits: SprayVisitRecord[]
}

export type RecordSprayDoneBody = {
  farmingSeasonId: string
  programmeId: string
  sprayDate: string
  chemical: string
  dosePerAcre: string
  secondChemical: string | null
  secondDosePerAcre: string | null
  waterPerAcre: string
  sticker: string | null
  acresSprayed: number
  lateBlightSeen: LateBlightSeen
  mediaUrls: string[]
}

export type RecordFollowUpBody = {
  farmingSeasonId: string
  programmeId: string
  contactDate: string
  contactKind: ContactKind
  result: FollowUpResult
  reason: FollowUpReason | null
  newSprayDate: string | null
}

export type RecordSprayVisitBody = {
  farmingSeasonId: string
  programmeId: string
  visitDate: string
  lateBlightSeen: LateBlightSeen
  afterSpray: AfterSpray
  mediaUrls: string[]
}
