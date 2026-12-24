import { createColumnHelper } from '@tanstack/react-table'
import { StatusBadge } from '@/components/shared/status-badge'
import { Blank } from '@/features/farmers/components/farmer-table/farmer-table-cells'
import {
  blankAwareLabel,
  dayLabel,
  localDayKey,
} from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import type { SeedRequisition, SeedRequisitionStatus } from '../api/types'

const STATUS_LABELS: Record<SeedRequisitionStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

const helper = createColumnHelper<FarmerTableFeatures, SeedRequisition>()

const textColumn = (
  id: string,
  header: string,
  read: (requisition: SeedRequisition) => string,
) =>
  helper.accessor(read, {
    id,
    header,
    sortFn: 'alphanumeric',
    meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
    cell: ({ getValue }) => getValue() || <Blank />,
  })

/** Filters, groups and sorts by local calendar day. */
const dateColumn = (
  id: 'requisitionDate' | 'requestedDeliveryDate' | 'createdAt' | 'updatedAt',
  header: string,
) =>
  helper.accessor(
    (requisition) => {
      const value = requisition[id]
      // Plain dates are already day keys; parsing them as UTC could shift the day.
      return value.length === 10 ? value : localDayKey(value)
    },
    {
      id,
      header,
      sortFn: 'text',
      meta: { filterLabel: header, filterValueFormatter: dayLabel },
      cell: ({ getValue }) => formatDate(getValue()),
    },
  )

/** Right-aligned; group rows and the totals row add it up, whatever the status. */
const requestedColumn = (header: string, format: (value: number) => string) => {
  const formatSum = (value: unknown) => format(typeof value === 'number' ? value : 0)
  return helper.accessor('requested', {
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
    aggregatedCell: ({ getValue }) => (
      <span className="font-medium">{formatSum(getValue())}</span>
    ),
    // Adds every row that matches the filters, not just the page on screen.
    footer: ({ column }) => formatSum(column.getAggregationValue()),
  })
}

const requisitionColumns = (requestedHeader: string, format: (value: number) => string) =>
  helper.columns([
    textColumn('family', 'Family', (requisition) => requisition.farmer.family.name),
    helper.accessor((requisition) => requisition.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      meta: { filterLabel: 'Farmer' },
      cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
    }),
    textColumn('accountNumber', 'Account number', (requisition) => requisition.farmer.accountNumber),
    textColumn('station', 'Station', (requisition) => requisition.farmer.station.name),
    textColumn('variety', 'Variety', (requisition) => requisition.variety.name),
    textColumn('seedSize', 'Seed size', (requisition) => requisition.seedSize?.name ?? ''),
    requestedColumn(requestedHeader, format),
    dateColumn('requisitionDate', 'Requisition date'),
    dateColumn('requestedDeliveryDate', 'Requested delivery date'),
    // Holds the label, so search, filters and the CSV all match what the badge says.
    helper.accessor((requisition) => STATUS_LABELS[requisition.status], {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      meta: { filterLabel: 'Status' },
      cell: ({ getValue, row }) => (
        <StatusBadge status={row.original.status} label={getValue()} />
      ),
    }),
    textColumn('remarks', 'Remarks', (requisition) => requisition.remarks ?? ''),
    dateColumn('createdAt', 'Created'),
    textColumn('createdBy', 'Created by', (requisition) => requisition.createdBy.name),
    dateColumn('updatedAt', 'Updated'),
  ])

export const acreRequisitionColumns = requisitionColumns('Requested acres', formatDecimal)
export const bagRequisitionColumns = requisitionColumns('Requested bags', formatNumber)
