import { createColumnHelper } from '@tanstack/react-table'
import { StatusBadge } from '@/components/shared/status-badge'
import { dayLabel, localDayKey } from '@/features/farmers/components/farmer-table/labels'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { FacilityStock, NikasiGatePass, NikasiStatus } from '../api/types'

const NIKASI_STATUS_LABELS: Record<NikasiStatus, string> = {
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
}

const bagsLabel = (value: unknown) => (typeof value === 'number' ? formatNumber(value) : 'Blank')

/** Columns that stock lines and gate passes have in common. */
function sharedColumns<TRow extends FacilityStock | NikasiGatePass>() {
  const helper = createColumnHelper<FarmerTableFeatures, TRow>()

  const text = (id: string, header: string, read: (row: TRow) => string) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'alphanumeric',
      meta: { filterLabel: header },
      cell: ({ getValue }) => getValue(),
    })

  /** Filters, groups and sorts by local calendar day; `read` returns a day key. */
  const day = (id: string, header: string, read: (row: TRow) => string) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'text',
      meta: { filterLabel: header, filterValueFormatter: dayLabel },
      cell: ({ getValue }) => formatDate(getValue()),
    })

  return {
    day,
    key: [
      helper.accessor((row) => row.facility.name, {
        id: 'facility',
        header: 'Facility',
        sortFn: 'alphanumeric',
        meta: { filterLabel: 'Facility' },
        cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
      }),
      text('variety', 'Variety', (row) => row.variety.name),
      text('seedSize', 'Seed size', (row) => row.seedSize.name),
      text('generation', 'Generation', (row) => row.generation.name),
    ],
    audit: [
      day('createdAt', 'Created', (row) => localDayKey(row.createdAt)),
      text('createdBy', 'Created by', (row) => row.createdBy.name),
      day('updatedAt', 'Updated', (row) => localDayKey(row.updatedAt)),
    ],
  }
}

const stockHelper = createColumnHelper<FarmerTableFeatures, FacilityStock>()
const stockShared = sharedColumns<FacilityStock>()

/** Right-aligned; group rows and the totals row add it up. */
const stockBagsColumn = (id: 'initialBags' | 'removedBags' | 'currentBags', header: string) =>
  stockHelper.accessor((stock) => stock[id], {
    id,
    header,
    sortFn: 'basic',
    aggregationFn: 'sum',
    enableGrouping: false,
    meta: { filterLabel: header, filterValueFormatter: bagsLabel, align: 'end' },
    cell: ({ getValue }) => (
      <span
        className={cn(
          id === 'currentBags' && 'font-medium',
          getValue() === 0 && 'font-normal text-muted-foreground',
        )}
      >
        {formatNumber(getValue())}
      </span>
    ),
    aggregatedCell: ({ getValue }) => <span className="font-medium">{bagsLabel(getValue())}</span>,
    // Adds every row that matches the filters, not just the page on screen.
    footer: ({ column }) => bagsLabel(column.getAggregationValue()),
  })

export const stockColumns = stockHelper.columns([
  ...stockShared.key,
  stockBagsColumn('initialBags', 'Initial bags'),
  stockBagsColumn('removedBags', 'Removed bags'),
  stockBagsColumn('currentBags', 'Current bags'),
  ...stockShared.audit,
])

const nikasiHelper = createColumnHelper<FarmerTableFeatures, NikasiGatePass>()
const nikasiShared = sharedColumns<NikasiGatePass>()

/** Cancelled passes gave their bags back, so they never count. */
const activeBagTotal = (passes: ReadonlyArray<NikasiGatePass>) =>
  passes.reduce((sum, { status, bags }) => (status === 'ACTIVE' ? sum + bags : sum), 0)

const activeBags = (passes: ReadonlyArray<NikasiGatePass>) => formatNumber(activeBagTotal(passes))

export const nikasiColumns = nikasiHelper.columns([
  nikasiShared.day('gatePassDate', 'Gate pass date', (pass) => pass.gatePassDate),
  ...nikasiShared.key,
  nikasiHelper.accessor('bags', {
    header: 'Bags',
    sortFn: 'basic',
    // Makes group rows show the cell below, which leaves cancelled passes out.
    aggregationFn: 'sum',
    enableGrouping: false,
    meta: {
      filterLabel: 'Bags',
      filterValueFormatter: bagsLabel,
      align: 'end',
      groupExportValue: (leafRows) => activeBagTotal(leafRows as NikasiGatePass[]),
    },
    cell: ({ getValue, row }) => (
      <span
        className={cn(
          'font-medium',
          row.original.status === 'CANCELLED' && 'font-normal text-muted-foreground line-through',
        )}
      >
        {formatNumber(getValue())}
      </span>
    ),
    aggregatedCell: ({ row }) => (
      <span className="font-medium">
        {activeBags(
          row
            .getLeafRows()
            .filter((leaf) => !leaf.getIsGrouped())
            .map((leaf) => leaf.original),
        )}
      </span>
    ),
    footer: ({ table }) =>
      activeBags(table.getFilteredRowModel().rows.map((row) => row.original)),
  }),
  // Holds the label, so search, filters and the CSV all match what the badge says.
  nikasiHelper.accessor((pass) => NIKASI_STATUS_LABELS[pass.status], {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    meta: { filterLabel: 'Status' },
    cell: ({ getValue, row }) => <StatusBadge status={row.original.status} label={getValue()} />,
  }),
  ...nikasiShared.audit,
])
