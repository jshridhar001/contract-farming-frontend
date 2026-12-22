import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/format'
import type { ActivityLogEntry } from '../api/mock-data'

const helper = createAppColumnHelper<ActivityLogEntry>()

export const activityColumns = helper.columns([
  helper.accessor('createdAt', {
    header: 'When',
    sortFn: 'datetime',
    cell: ({ getValue }) => (
      <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(getValue())}</span>
    ),
  }),
  helper.accessor('actor', { header: 'User', sortFn: 'text' }),
  helper.accessor('action', {
    header: 'Action',
    cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge>,
  }),
  helper.accessor('entityType', { header: 'Record', sortFn: 'text' }),
  helper.accessor('summary', {
    header: 'Summary',
    enableSorting: false,
    cell: ({ getValue }) => <span className="font-sans">{getValue()}</span>,
  }),
])

export const getActivityRowId = (row: ActivityLogEntry) => row.id
