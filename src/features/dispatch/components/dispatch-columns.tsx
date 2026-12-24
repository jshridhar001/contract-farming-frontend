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
import { cn } from '@/lib/utils'
import type { SeedDispatch } from '../api/types'
import {
  acresCovered,
  bagsOf,
  countedSum,
  DISPATCH_STATUS_LABELS,
  farmerCount,
  type DispatchLineRow,
} from '../lib/summary'

/** Column builders that trucks and dispatch lots have in common. */
function sharedColumns<TRow extends SeedDispatch | DispatchLineRow>() {
  const helper = createColumnHelper<FarmerTableFeatures, TRow>()

  const text = (id: string, header: string, read: (row: TRow) => string | null) =>
    helper.accessor((row) => read(row) ?? '', {
      id,
      header,
      sortFn: 'alphanumeric',
      meta: { filterLabel: header, filterValueFormatter: blankAwareLabel },
      cell: ({ getValue }) => getValue() || <Blank />,
    })

  /** The column that names the row. */
  const name = (id: string, header: string, read: (row: TRow) => string) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'alphanumeric',
      meta: { filterLabel: header },
      cell: ({ getValue }) => <span className="font-sans font-medium">{getValue()}</span>,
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

  /** Right-aligned; group rows and the totals row add up every truck that was not cancelled. */
  const amount = (
    id: string,
    header: string,
    read: (row: TRow) => number | null,
    format: (value: number) => string = formatNumber,
  ) =>
    helper.accessor(read, {
      id,
      header,
      sortFn: 'basic',
      // Makes group rows show the cell below, which leaves cancelled trucks out.
      aggregationFn: 'sum',
      enableGrouping: false,
      meta: {
        filterLabel: header,
        filterValueFormatter: (value) => (typeof value === 'number' ? format(value) : 'Blank'),
        align: 'end',
        groupExportValue: (leafRows) => countedSum(leafRows as TRow[], read),
      },
      cell: ({ getValue, row }) => {
        const value = getValue()
        if (value === null) return <Blank />
        return (
          <span
            className={cn(
              row.original.status === 'CANCELLED' && 'text-muted-foreground line-through',
            )}
          >
            {format(value)}
          </span>
        )
      },
      aggregatedCell: ({ row }) => {
        const sum = countedSum(
          row
            .getLeafRows()
            .filter((leaf) => !leaf.getIsGrouped())
            .map((leaf) => leaf.original),
          read,
        )
        return sum === null ? <Blank /> : <span className="font-medium">{format(sum)}</span>
      },
      // Adds every row that matches the filters, not just the page on screen.
      footer: ({ table }) => {
        const sum = countedSum(
          table.getFilteredRowModel().rows.map((row) => row.original),
          read,
        )
        return sum === null ? <Blank /> : format(sum)
      },
    })

  // Holds the label, so search, filters and the CSV all match what the badge says.
  const status = helper.accessor((row) => DISPATCH_STATUS_LABELS[row.status], {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    meta: { filterLabel: 'Status' },
    cell: ({ getValue, row }) => <StatusBadge status={row.original.status} label={getValue()} />,
  })

  return { text, name, day, amount, status }
}

const truckHelper = createColumnHelper<FarmerTableFeatures, SeedDispatch>()
const truck = sharedColumns<SeedDispatch>()

export const truckColumns = truckHelper.columns([
  truck.day('dispatchDate', 'Dispatch date', (dispatch) => dispatch.dispatchDate),
  truck.name('truckNumber', 'Truck number', (dispatch) => dispatch.truckNumber),
  truck.text('toLocation', 'Destination', (dispatch) => dispatch.toLocation),
  // Not added up: the same farmer can be on several trucks.
  truckHelper.accessor((dispatch) => farmerCount(dispatch.lines), {
    id: 'farmers',
    header: 'Farmers',
    sortFn: 'basic',
    enableGrouping: false,
    meta: { filterLabel: 'Farmers', align: 'end' },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  truck.amount('bags', 'Bags', (dispatch) => bagsOf(dispatch.lines)),
  truck.amount('grossWeightKg', 'Gross weight (kg)', (dispatch) => dispatch.grossWeightKg),
  truck.amount('tareWeightKg', 'Tare weight (kg)', (dispatch) => dispatch.tareWeightKg),
  truck.amount('netWeightKg', 'Net weight (kg)', (dispatch) => dispatch.netWeightKg),
  truck.text('gatePassNumber', 'Gate pass', (dispatch) => dispatch.gatePassNumber),
  truck.text('weightSlipNumber', 'Weight slip', (dispatch) => dispatch.weightSlipNumber),
  truck.text('driverMobileNumber', 'Driver mobile', (dispatch) => dispatch.driverMobileNumber),
  truck.status,
  truck.text('remarks', 'Remarks', (dispatch) => dispatch.remarks),
  truck.day('createdAt', 'Created', (dispatch) => localDayKey(dispatch.createdAt)),
  truck.text('createdBy', 'Created by', (dispatch) => dispatch.createdBy.name),
  truck.day('updatedAt', 'Updated', (dispatch) => localDayKey(dispatch.updatedAt)),
])

const lineHelper = createColumnHelper<FarmerTableFeatures, DispatchLineRow>()
const line = sharedColumns<DispatchLineRow>()

export const lineColumns = lineHelper.columns([
  line.day('dispatchDate', 'Dispatch date', ({ dispatch }) => dispatch.dispatchDate),
  line.text('truckNumber', 'Truck number', ({ dispatch }) => dispatch.truckNumber),
  line.text('family', 'Family', ({ farmer }) => farmer.family.name),
  line.name('farmer', 'Farmer', ({ farmer }) => farmer.name),
  line.text('accountNumber', 'Account number', ({ farmer }) => farmer.accountNumber),
  line.text('station', 'Station', ({ farmer }) => farmer.station.name),
  line.text('variety', 'Variety', ({ variety }) => variety.name),
  line.text('seedSize', 'Seed size', ({ seedSize }) => seedSize.name),
  line.text('generation', 'Generation', ({ generation }) => generation.name),
  line.text('facility', 'Facility', ({ facility }) => facility.name),
  line.amount('bags', 'Bags', ({ bags }) => bags),
  line.amount('acresCovered', 'Acres covered', acresCovered, formatDecimal),
  line.text('requisitionType', 'Requisition', ({ unit }) => (unit === 'ACRES' ? 'Acres' : 'Bags')),
  line.status,
])
