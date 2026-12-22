import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { formatDate } from '@/lib/format'
import type { FieldVisit } from '../api/mock-data'

const helper = createAppColumnHelper<FieldVisit>()

export const visitColumns = helper.columns([
  helper.accessor('visitedOn', {
    header: 'Date',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
  }),
  helper.accessor('farmer', { header: 'Farmer', sortFn: 'text' }),
  helper.accessor('field', { header: 'Field', sortFn: 'text' }),
  helper.accessor('village', { header: 'Village', sortFn: 'text' }),
  helper.accessor('observations', {
    header: 'Observations',
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className="line-clamp-2 min-w-48 font-sans text-muted-foreground">{getValue()}</span>
    ),
  }),
])

export const getVisitRowId = (row: FieldVisit) => row.id
