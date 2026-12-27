import { formatDateOnlyString } from '@/lib/date-only'
import type {
  LateBlightSeen,
  ScheduleStatus,
  SprayProgramme,
  SprayScheduleRow,
} from '../api/types'

const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })

export const LATE_BLIGHT_LABELS: Record<LateBlightSeen, string> = {
  NONE: 'No',
  FEW_PLANTS: 'Few plants',
  PATCHES: 'Patches',
  WHOLE_FIELD: 'Whole field',
}

export const SCHEDULE_STATUS_LABELS: Record<ScheduleStatus, string> = {
  DONE: 'Done',
  DUE_TODAY: 'Due today',
  OVERDUE: 'Overdue',
  UPCOMING: 'Upcoming',
  IF_CONTROLLED: 'If controlled',
}

export function todayKey() {
  return formatDateOnlyString(new Date())
}

export function addDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return formatDateOnlyString(date)
}

function formatShortDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return shortDate.format(new Date(year, month - 1, day))
}

export function dueLabel(row: SprayScheduleRow) {
  if (row.dueStart === row.dueEnd) return formatShortDate(row.dueStart)
  return `${formatShortDate(row.dueStart)} – ${formatShortDate(row.dueEnd)}`
}

export function doneLabel(isoDate: string) {
  return formatShortDate(isoDate)
}

export function rowStatus(row: SprayScheduleRow, today = todayKey()): ScheduleStatus {
  if (row.dateDone) return 'DONE'
  if (row.conditional) return 'IF_CONTROLLED'
  if (today >= row.dueStart && today <= row.dueEnd) return 'DUE_TODAY'
  if (today > row.dueEnd) return 'OVERDUE'
  return 'UPCOMING'
}

/** The open row that most needs attention: overdue, then due today, then the next date. */
export function nextOpenRow(programme: SprayProgramme, today = todayKey()) {
  const open = programme.rows.filter((row) => !row.dateDone)
  const overdue = open.find((row) => rowStatus(row, today) === 'OVERDUE')
  if (overdue) return overdue
  const dueToday = open.find((row) => rowStatus(row, today) === 'DUE_TODAY')
  if (dueToday) return dueToday
  return open.find((row) => !row.conditional) ?? open[0] ?? null
}

export function programmeStatus(programme: SprayProgramme, today = todayKey()): ScheduleStatus {
  const next = nextOpenRow(programme, today)
  if (!next) return 'DONE'
  return rowStatus(next, today)
}

export function nextWorkDueLabel(programme: SprayProgramme, today = todayKey()) {
  const next = nextOpenRow(programme, today)
  if (!next) return 'No further spray due'
  return `${dueLabel(next)} · ${next.work}`
}

export function latestBlight(programme: SprayProgramme): LateBlightSeen | null {
  for (let index = programme.rows.length - 1; index >= 0; index -= 1) {
    const blight = programme.rows[index]?.blightSeen
    if (blight) return blight
  }
  return null
}

export function openSprayRow(programme: SprayProgramme) {
  return (
    programme.rows.find((row) => row.kind === 'SPRAY' && !row.dateDone && !row.conditional) ??
    programme.rows.find((row) => row.kind === 'SPRAY' && !row.dateDone) ??
    null
  )
}

/** Spray that can be recorded now. A later spray stays closed until the visit clears it. */
export function dueSprayRow(programme: SprayProgramme) {
  return (
    programme.rows.find((row) => row.kind === 'SPRAY' && !row.dateDone && !row.conditional) ?? null
  )
}

export function openVisitRow(programme: SprayProgramme) {
  return programme.rows.find((row) => row.kind === 'FIELD_VISIT' && !row.dateDone) ?? null
}
