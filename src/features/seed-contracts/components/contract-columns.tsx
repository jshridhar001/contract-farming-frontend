import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
  localDayKey,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { SeedContract } from '../api/types'

const helper = createColumnHelper<FarmerTableFeatures, SeedContract>()

const textColumn = (id: string, header: string, read: (contract: SeedContract) => string) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'alphanumeric',
    meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  })

/** Filters, groups and sorts by local calendar day. */
const dateColumn = (id: 'createdAt' | 'updatedAt', header: string) =>
  helper.accessor((contract) => localDayKey(contract[id]), {
    id,
    header,
    sortFn: 'text',
    meta: { filterLabel: header, filterValueFormatter: dayLabel },
    cell: ({ row }) => formatDate(row.original[id]),
  })

/** A right-aligned number that group rows and the totals row add up. */
const sumColumn = (
  id: string,
  header: string,
  read: (contract: SeedContract) => number,
  format: (value: number) => string,
) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'basic',
    aggregationFn: 'sum',
    enableGrouping: false,
    meta: {
      filterLabel: header,
      filterValueFormatter: (value) => (typeof value === 'number' ? format(value) : 'Blank'),
      align: 'end',
    },
    cell: ({ getValue }) => format(getValue()),
    aggregatedCell: ({ getValue }) => {
      const value: unknown = getValue()
      return <span className="font-medium">{format(typeof value === 'number' ? value : 0)}</span>
    },
    // Adds every row that matches the filters, not just the page on screen.
    footer: ({ column }) => {
      const value: unknown = column.getAggregationValue()
      return format(typeof value === 'number' ? value : 0)
    },
  })

const partyColumns = [
  textColumn('family', 'Family', (contract) => contract.farmer.family.name),
  helper.accessor((contract) => contract.farmer.name, {
    id: 'farmer',
    header: 'Farmer',
    sortFn: 'text',
    meta: { filterLabel: 'Farmer' },
    cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
  }),
  textColumn('accountNumber', 'Account number', (contract) => contract.farmer.accountNumber),
  textColumn('station', 'Station', (contract) => contract.farmer.station.name),
  textColumn('variety', 'Variety', (contract) => contract.variety.name),
  textColumn('seedSize', 'Seed size', (contract) => contract.seedSize?.name ?? ''),
]

const quantityColumns = (contractedHeader: string, format: (value: number) => string) => [
  sumColumn('contracted', contractedHeader, (contract) => contract.contracted, format),
  sumColumn('requested', 'Requested', (contract) => contract.requested, format),
  sumColumn('remaining', 'Remaining', (contract) => contract.remaining, format),
]

const recordColumns = [
  helper.accessor('contractDate', {
    header: 'Contract date',
    sortFn: 'text',
    meta: { filterLabel: 'Contract date', filterValueFormatter: dayLabel },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  dateColumn('createdAt', 'Created'),
  textColumn('createdBy', 'Created by', (contract) => contract.createdBy.name),
  dateColumn('updatedAt', 'Updated'),
  helper.accessor((contract) => contract.contractUrl ?? '', {
    id: 'document',
    header: 'Document',
    sortFn: 'text',
    enableGrouping: false,
    meta: {
      filterLabel: 'Document',
      filterValueFormatter: (value) => (value ? String(value) : 'Not uploaded'),
    },
    cell: ({ getValue }) => {
      const url = getValue()
      if (!url) return <span className="font-sans text-muted-foreground">Not uploaded</span>
      return (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="font-sans underline underline-offset-4"
        >
          View
        </a>
      )
    },
  }),
]

export const acreContractColumns = helper.columns([
  ...partyColumns,
  ...quantityColumns('Contracted acres', formatDecimal),
  ...recordColumns,
])

export const bagContractColumns = helper.columns([
  ...partyColumns,
  ...quantityColumns('Contracted bags', formatNumber),
  helper.accessor('bagsPerAcre', {
    header: 'Bags per acre',
    sortFn: 'basic',
    enableGrouping: false,
    meta: { filterLabel: 'Bags per acre', filterValueFormatter: blankAwareLabel, align: 'end' },
    cell: ({ getValue }) => getValue() ?? <Blank />,
  }),
  ...recordColumns,
])
