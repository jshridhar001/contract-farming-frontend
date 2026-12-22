import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { StatusBadge } from '@/components/shared/status-badge'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { Requisition, StockLine } from '../api/mock-data'

const requisitionHelper = createAppColumnHelper<Requisition>()

export const requisitionColumns = requisitionHelper.columns([
  requisitionHelper.accessor('number', { header: 'Requisition', sortFn: 'alphanumeric' }),
  requisitionHelper.accessor('farmer', { header: 'Farmer', sortFn: 'text' }),
  requisitionHelper.accessor('variety', {
    header: 'Variety',
    sortFn: 'text',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span>{row.original.variety}</span>
        <span className="text-xs text-muted-foreground">Size {row.original.seedSize}</span>
      </div>
    ),
  }),
  requisitionHelper.accessor('quantity', {
    header: 'Quantity',
    meta: { align: 'end' },
    cell: ({ row }) =>
      row.original.kind === 'ACRE'
        ? `${formatDecimal(row.original.quantity)} ac`
        : `${formatNumber(row.original.quantity)} bags`,
  }),
  requisitionHelper.accessor('deliveryDate', {
    header: 'Deliver by',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
  }),
  requisitionHelper.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
])

export const getRequisitionRowId = (row: Requisition) => row.id

const stockHelper = createAppColumnHelper<StockLine>()

export const stockColumns = stockHelper.columns([
  stockHelper.accessor('facility', { header: 'Facility', sortFn: 'text' }),
  stockHelper.accessor('variety', { header: 'Variety', sortFn: 'text' }),
  stockHelper.accessor('seedSize', { header: 'Size', sortFn: 'alphanumeric' }),
  stockHelper.accessor('generation', { header: 'Gen.', sortFn: 'alphanumeric' }),
  stockHelper.accessor('initialBags', {
    header: 'Initial',
    meta: { align: 'end' },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  stockHelper.accessor('removedBags', {
    header: 'Removed',
    meta: { align: 'end' },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  stockHelper.accessor('currentBags', {
    header: 'Current',
    meta: { align: 'end' },
    cell: ({ getValue }) => <span className="font-medium">{formatNumber(getValue())}</span>,
  }),
])

export const getStockRowId = (row: StockLine) => row.id
