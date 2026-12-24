import { createColumnHelper } from '@tanstack/react-table'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import { blankAwareLabel, dayLabel } from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { isCancelledTransfer } from '../api/types'
import type { TransferLineRow } from '../lib/summary'

const lineHelper = createColumnHelper<FarmerTableFeatures, TransferLineRow>()

export const transferLineColumns = lineHelper.columns([
  lineHelper.accessor(({ transfer }) => transfer.transferDate, {
    id: 'transferDate',
    header: 'Transfer date',
    sortFn: 'text',
    meta: { filterLabel: 'Transfer date', filterValueFormatter: dayLabel },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  lineHelper.accessor(({ transfer }) => transfer.truckNumber, {
    id: 'truckNumber',
    header: 'Truck number',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'Truck number', filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  }),
  lineHelper.accessor(({ transfer }) => transfer.fromFarmer.name, {
    id: 'fromFarmer',
    header: 'From',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'From' },
    cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
  }),
  lineHelper.accessor(({ transfer }) => transfer.toFarmer.name, {
    id: 'toFarmer',
    header: 'To',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'To' },
    cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
  }),
  lineHelper.accessor(({ variety }) => variety.name, {
    id: 'variety',
    header: 'Variety',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'Variety' },
    cell: ({ getValue }) => getValue() || <Blank />,
  }),
  lineHelper.accessor(({ seedSize }) => seedSize.name, {
    id: 'seedSize',
    header: 'Seed size',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'Seed size' },
    cell: ({ getValue }) => getValue() || <Blank />,
  }),
  lineHelper.accessor(({ generation }) => generation.name, {
    id: 'generation',
    header: 'Generation',
    sortFn: 'alphanumeric',
    meta: { filterLabel: 'Generation' },
    cell: ({ getValue }) => getValue() || <Blank />,
  }),
  lineHelper.accessor(({ bags }) => bags, {
    id: 'bags',
    header: 'Bags',
    sortFn: 'basic',
    aggregationFn: 'sum',
    enableGrouping: false,
    meta: {
      filterLabel: 'Bags',
      filterValueFormatter: (value) => (typeof value === 'number' ? formatNumber(value) : 'Blank'),
      align: 'end',
    },
    cell: ({ getValue, row }) => (
      <span
        className={cn(
          isCancelledTransfer(row.original) && 'text-muted-foreground line-through',
        )}
      >
        {formatNumber(getValue())}
      </span>
    ),
    footer: ({ table }) => {
      const rows = table.getFilteredRowModel().rows.map((row) => row.original)
      return formatNumber(
        rows.reduce((sum, row) => (isCancelledTransfer(row) ? sum : sum + row.bags), 0),
      )
    },
  }),
])
