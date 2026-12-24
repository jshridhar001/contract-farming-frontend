import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal } from '@/lib/format'
import type { FieldPlantation } from '../api/types'

const helper = createColumnHelper<FarmerTableFeatures, FieldPlantation>()

const textColumn = (id: string, header: string, read: (row: FieldPlantation) => string) =>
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
  read: (row: FieldPlantation) => string | null,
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

const numberLabel = (value: unknown, decimals: boolean) =>
  typeof value === 'number' ? (decimals ? formatDecimal(value) : String(value)) : 'Blank'

type PlantationColumnsOptions = {
  onOpen: (plantation: FieldPlantation) => void
}

export const plantationColumns = ({ onOpen }: PlantationColumnsOptions) =>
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
    textColumn('variety', 'Variety', (row) => row.variety.name),
    textColumn('seedSize', 'Seed size', (row) => row.seedSize.name),
    helper.accessor('bags', {
      id: 'bags',
      header: 'Bags',
      sortFn: 'basic',
      aggregationFn: 'sum',
      enableGrouping: false,
      meta: { filterLabel: 'Bags', filterValueFormatter: (value) => numberLabel(value, false), align: 'end' },
      cell: ({ getValue }) => getValue(),
      aggregatedCell: ({ getValue }) => {
        const value: unknown = getValue()
        return <span className="font-medium">{numberLabel(typeof value === 'number' ? value : 0, false)}</span>
      },
      footer: ({ column }) => {
        const value: unknown = column.getAggregationValue()
        return numberLabel(typeof value === 'number' ? value : 0, false)
      },
    }),
    helper.accessor('acresPlanted', {
      id: 'acresPlanted',
      header: 'Acres planted',
      sortFn: 'basic',
      aggregationFn: 'sum',
      enableGrouping: false,
      meta: {
        filterLabel: 'Acres planted',
        filterValueFormatter: (value) => numberLabel(value, true),
        align: 'end',
      },
      cell: ({ getValue }) => formatDecimal(getValue()),
      aggregatedCell: ({ getValue }) => {
        const value: unknown = getValue()
        return <span className="font-medium">{numberLabel(typeof value === 'number' ? value : 0, true)}</span>
      },
      footer: ({ column }) => {
        const value: unknown = column.getAggregationValue()
        return numberLabel(typeof value === 'number' ? value : 0, true)
      },
    }),
    dayColumn('startDate', 'Start', (row) => row.startDate),
    dayColumn('endDate', 'End', (row) => row.endDate),
    textColumn('officer', 'Officer', (row) => row.field.assignedOfficer.name),
    dayColumn('createdAt', 'Created', (row) => row.createdAt),
    dayColumn('updatedAt', 'Updated', (row) => row.updatedAt),
  ])
