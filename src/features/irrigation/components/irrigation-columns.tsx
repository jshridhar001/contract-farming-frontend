import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate } from '@/lib/format'
import type { FieldIrrigation } from '../api/types'

const helper = createColumnHelper<FarmerTableFeatures, FieldIrrigation>()

const textColumn = (id: string, header: string, read: (row: FieldIrrigation) => string) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'alphanumeric',
    meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  })

const dayColumn = (
  id: 'startDate' | 'endDate' | 'createdAt' | 'updatedAt',
  header: string,
  read: (row: FieldIrrigation) => string | null,
) =>
  helper.accessor((row) => read(row) ?? '', {
    id,
    header,
    sortFn: 'text',
    meta: { filterLabel: header, filterValueFormatter: dayLabel },
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? formatDate(value) : <Blank />
    },
  })

type IrrigationColumnsOptions = {
  onOpen: (irrigation: FieldIrrigation) => void
}

export const irrigationColumns = ({ onOpen }: IrrigationColumnsOptions) =>
  helper.columns([
    textColumn('family', 'Family', (row) => row.field.farmer.family.name),
    helper.accessor((row) => row.field.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      meta: { filterLabel: 'Farmer' },
      cell: ({ row, getValue }) => (
        <button
          type="button"
          className="text-left font-sans font-medium underline-offset-4 hover:underline"
          onClick={() => onOpen(row.original)}
        >
          {getValue()}
        </button>
      ),
    }),
    textColumn('accountNumber', 'Account number', (row) => row.field.farmer.accountNumber),
    textColumn('station', 'Station', (row) => row.field.farmer.station.name),
    helper.accessor((row) => row.field.name, {
      id: 'field',
      header: 'Field',
      sortFn: 'alphanumeric',
      meta: { filterLabel: 'Field' },
      cell: ({ row, getValue }) => (
        <button
          type="button"
          className="text-left font-sans font-medium underline-offset-4 hover:underline"
          onClick={() => onOpen(row.original)}
        >
          {getValue()}
        </button>
      ),
    }),
    helper.accessor('cycleNumber', {
      id: 'cycle',
      header: 'Cycle',
      sortFn: 'basic',
      enableGrouping: false,
      meta: { filterLabel: 'Cycle', align: 'end' },
      cell: ({ getValue }) => <span className="font-secondary tabular-nums">{getValue()}</span>,
    }),
    dayColumn('startDate', 'Start', (row) => row.startDate),
    dayColumn('endDate', 'End', (row) => row.endDate),
    textColumn('officer', 'Officer', (row) => row.field.assignedOfficer.name),
    dayColumn('createdAt', 'Created', (row) => row.createdAt),
    dayColumn('updatedAt', 'Updated', (row) => row.updatedAt),
  ])
