import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { StatusBadge } from '@/components/shared/status-badge'
import { formatDecimal } from '@/lib/format'
import type { OfficerToday } from '../api/mock-data'

const helper = createAppColumnHelper<OfficerToday>()

export const officerColumns = helper.columns([
  helper.accessor('name', {
    header: 'Officer',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
  }),
  helper.accessor('station', { header: 'Station', sortFn: 'text' }),
  helper.accessor('checkInAt', {
    header: 'Check in',
    sortUndefined: 'last',
    cell: ({ getValue }) => getValue() ?? '—',
  }),
  helper.accessor('kmsTravelled', {
    header: 'Kms',
    meta: { align: 'end' },
    sortUndefined: 'last',
    cell: ({ getValue }) => {
      const kms = getValue()
      return kms === null ? '—' : formatDecimal(kms)
    },
  }),
  helper.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
])

export const getOfficerRowId = (row: OfficerToday) => row.id
