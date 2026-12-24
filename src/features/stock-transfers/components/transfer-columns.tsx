import { createColumnHelper } from '@tanstack/react-table'
import { StatusBadge } from '@/components/shared/status-badge'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import { blankAwareLabel, dayLabel } from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import type { StockTransfer } from '../api/types'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { isExcludedTransfer, TRANSFER_STATUS_LABELS, type TransferLineRow } from '../lib/summary'

function sharedColumns<TRow extends StockTransfer | TransferLineRow>() {
  const helper = createColumnHelper<FarmerTableFeatures, TRow>()

  const text = (id: string, header: string, read: (row: TRow) => string | null) =>
    helper.accessor((row) => read(row) ?? '', {
      id,
      header,
      sortFn: 'alphanumeric',
      meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
      cell: ({ getValue }) => getValue() || <Blank />,
    })

  const name = (id: string, header: string, read: (row: TRow) => string) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'alphanumeric',
      meta: { filterLabel: header },
      cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
    })

  const day = (id: string, header: string, read: (row: TRow) => string) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'text',
      meta: { filterLabel: header, filterValueFormatter: dayLabel },
      cell: ({ getValue }) => formatDate(getValue()),
    })

  const amount = (id: string, header: string, read: (row: TRow) => number | null) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'basic',
      aggregationFn: 'sum',
      enableGrouping: false,
      meta: {
        filterLabel: header,
        filterValueFormatter: (value) => (typeof value === 'number' ? formatNumber(value) : 'Blank'),
        align: 'end',
      },
      cell: ({ getValue, row }) => {
        const value = getValue()
        if (value === null) return <Blank />
        return (
          <span
            className={cn(
              isExcludedTransfer(row.original.status) && 'text-muted-foreground line-through',
            )}
          >
            {formatNumber(value)}
          </span>
        )
      },
      footer: ({ table }) => {
        const rows = table.getFilteredRowModel().rows.map((row) => row.original)
        if (rows.every((row) => read(row) === null)) return <Blank />
        return formatNumber(
          rows.reduce(
            (sum, row) => (isExcludedTransfer(row.status) ? sum : sum + (read(row) ?? 0)),
            0,
          ),
        )
      },
    })

  const status = helper.accessor((row) => TRANSFER_STATUS_LABELS[row.status], {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    meta: { filterLabel: 'Status' },
    cell: ({ getValue, row }) => <StatusBadge status={row.original.status} label={getValue()} />,
  })

  return { text, name, day, amount, status }
}

const lineHelper = createColumnHelper<FarmerTableFeatures, TransferLineRow>()
const line = sharedColumns<TransferLineRow>()

export const transferLineColumns = lineHelper.columns([
  line.day('transferDate', 'Transfer date', ({ transfer: row }) => row.transferDate),
  line.text('truckNumber', 'Truck number', ({ transfer: row }) => row.truckNumber),
  line.name('fromFarmer', 'From', ({ transfer: row }) => row.fromFarmer.name),
  line.name('toFarmer', 'To', ({ transfer: row }) => row.toFarmer.name),
  line.text('variety', 'Variety', ({ variety }) => variety.name),
  line.text('seedSize', 'Seed size', ({ seedSize }) => seedSize.name),
  line.text('generation', 'Generation', ({ generation }) => generation.name),
  line.amount('bags', 'Bags', ({ bags }) => bags),
  line.status,
])
