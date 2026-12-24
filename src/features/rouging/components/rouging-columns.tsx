import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal } from '@/lib/format'
import type { FieldRouging } from '../api/types'

const helper = createColumnHelper<FarmerTableFeatures, FieldRouging>()

const textColumn = (id: string, header: string, read: (row: FieldRouging) => string) =>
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
  read: (row: FieldRouging) => string | null,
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

const countLabel = (value: unknown) =>
  typeof value === 'number' ? formatDecimal(value) : 'Blank'

const countColumn = (
  id: 'virusInfectedPlantsRemoved' | 'offVarietyPlantsRemoved',
  header: string,
) =>
  helper.accessor(id, {
    id,
    header,
    sortFn: 'basic',
    aggregationFn: 'sum',
    enableGrouping: false,
    meta: {
      filterLabel: header,
      filterValueFormatter: countLabel,
      align: 'end',
    },
    cell: ({ getValue }) => {
      const value = getValue()
      return value === null ? <Blank /> : formatDecimal(value)
    },
    aggregatedCell: ({ getValue }) => {
      const value: unknown = getValue()
      return (
        <span className="font-medium">{countLabel(typeof value === 'number' ? value : 0)}</span>
      )
    },
    footer: ({ column }) => {
      const value: unknown = column.getAggregationValue()
      return countLabel(typeof value === 'number' ? value : 0)
    },
  })

type RougingColumnsOptions = {
  onOpen: (rouging: FieldRouging) => void
}

export const rougingColumns = ({ onOpen }: RougingColumnsOptions) =>
  helper.columns([
    textColumn('family', 'Family', (row) => row.plantation.field.farmer.family.name),
    helper.accessor((row) => row.plantation.field.farmer.name, {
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
    textColumn('accountNumber', 'Account number', (row) => row.plantation.field.farmer.accountNumber),
    textColumn('station', 'Station', (row) => row.plantation.field.farmer.station.name),
    helper.accessor((row) => row.plantation.field.name, {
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
    textColumn('variety', 'Variety', (row) => row.plantation.variety.name),
    textColumn('seedSize', 'Seed size', (row) => row.plantation.seedSize.name),
    dayColumn('startDate', 'Start', (row) => row.startDate),
    dayColumn('endDate', 'End', (row) => row.endDate),
    countColumn('virusInfectedPlantsRemoved', 'Virus infected removed'),
    countColumn('offVarietyPlantsRemoved', 'Off-variety removed'),
    textColumn('officer', 'Officer', (row) => row.plantation.field.assignedOfficer.name),
    dayColumn('createdAt', 'Created', (row) => row.createdAt),
    dayColumn('updatedAt', 'Updated', (row) => row.updatedAt),
  ])
