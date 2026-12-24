import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
  localDayKey,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal } from '@/lib/format'
import type { FarmerField } from '../api/types'
import { getFieldSurvey } from '../lib/field-survey'

const helper = createColumnHelper<FarmerTableFeatures, FarmerField>()

const textColumn = (id: string, header: string, read: (field: FarmerField) => string) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'alphanumeric',
    meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  })

const dateColumn = (id: 'createdAt' | 'updatedAt', header: string) =>
  helper.accessor((field) => localDayKey(field[id]), {
    id,
    header,
    sortFn: 'text',
    meta: { filterLabel: header, filterValueFormatter: dayLabel },
    cell: ({ row }) => formatDate(row.original[id]),
  })

const acresLabel = (value: unknown) =>
  typeof value === 'number' ? formatDecimal(value) : 'Blank'

type FieldColumnsOptions = {
  onOpen: (field: FarmerField) => void
}

export const fieldColumns = ({ onOpen }: FieldColumnsOptions) =>
  helper.columns([
    textColumn('family', 'Family', (field) => field.farmer.family.name),
    helper.accessor((field) => field.farmer.name, {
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
    textColumn('accountNumber', 'Account number', (field) => field.farmer.accountNumber),
    textColumn('station', 'Station', (field) => field.farmer.station.name),
    textColumn('village', 'Village', (field) => field.farmer.village.name),
    helper.accessor('name', {
      id: 'name',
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
    helper.accessor('acres', {
      id: 'acres',
      header: 'Acres',
      sortFn: 'basic',
      aggregationFn: 'sum',
      enableGrouping: false,
      meta: { filterLabel: 'Acres', filterValueFormatter: acresLabel, align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
      aggregatedCell: ({ getValue }) => {
        const value: unknown = getValue()
        return <span className="font-medium">{acresLabel(typeof value === 'number' ? value : 0)}</span>
      },
      footer: ({ column }) => {
        const value: unknown = column.getAggregationValue()
        return acresLabel(typeof value === 'number' ? value : 0)
      },
    }),
    textColumn('assignedOfficer', 'Assigned officer', (field) => field.assignedOfficer.name),
    textColumn('geoLocation', 'Geo location', (field) =>
      getFieldSurvey(field.geoLocation) ? 'Mapped' : '',
    ),
    dateColumn('createdAt', 'Created'),
    dateColumn('updatedAt', 'Updated'),
    textColumn('createdBy', 'Created by', (field) => field.createdBy.name),
  ])
