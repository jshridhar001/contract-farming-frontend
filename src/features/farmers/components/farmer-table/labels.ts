import { formatDate } from '@/lib/format'
import type { FarmerAccountType } from '../../api/types'
import { getFilterValueKey } from './filter-fns'

export const ACCOUNT_TYPE_LABELS: Record<FarmerAccountType, string> = {
  FAMILY_PRIMARY: 'Primary',
  FAMILY_MEMBER: 'Member',
}

export function blankAwareLabel(value: unknown) {
  const key = getFilterValueKey(value)
  return key === '' ? 'Blank' : key
}

/** `YYYY-MM-DD` in local time, so dates filter, group and sort by calendar day. */
export function localDayKey(value: string) {
  const date = new Date(value)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const dayLabel = (value: unknown) =>
  typeof value === 'string' && value ? formatDate(value) : 'Blank'
