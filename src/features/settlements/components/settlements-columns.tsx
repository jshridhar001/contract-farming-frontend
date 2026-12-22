import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { formatCurrency, formatDate, formatDecimal, formatNumber } from '@/lib/format'
import { COST_DRIVER_LABELS, type FinanceParticular, type IncomingGatePass } from '../api/mock-data'

const incomingHelper = createAppColumnHelper<IncomingGatePass>()

export const incomingColumns = incomingHelper.columns([
  incomingHelper.accessor('gatePassNumber', {
    header: 'Gate pass',
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium">#{row.original.gatePassNumber}</span>
        {row.original.manualNumber && (
          <span className="text-xs text-muted-foreground">Slip {row.original.manualNumber}</span>
        )}
      </div>
    ),
  }),
  incomingHelper.accessor('receivedOn', {
    header: 'Received',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="whitespace-nowrap">{formatDate(getValue())}</span>,
  }),
  incomingHelper.accessor('farmer', { header: 'Farmer', sortFn: 'text' }),
  incomingHelper.accessor('variety', { header: 'Variety', sortFn: 'text' }),
  incomingHelper.accessor('truckNumber', {
    header: 'Truck',
    enableSorting: false,
    cell: ({ getValue }) => <span className="whitespace-nowrap">{getValue()}</span>,
  }),
  incomingHelper.accessor('bags', {
    header: 'Bags',
    meta: { align: 'end' },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
  incomingHelper.accessor('netWeightKg', {
    header: 'Net kg',
    meta: { align: 'end' },
    cell: ({ getValue }) => formatNumber(getValue()),
  }),
])

export const getIncomingRowId = (row: IncomingGatePass) => row.id

const particularHelper = createAppColumnHelper<FinanceParticular>()

export const particularColumns = particularHelper.columns([
  particularHelper.accessor('name', {
    header: 'Particular',
    enableSorting: false,
    cell: ({ getValue }) => <span className="font-sans">{getValue()}</span>,
  }),
  particularHelper.accessor('costDriver', {
    header: 'Charged on',
    enableSorting: false,
    cell: ({ getValue }) => (
      <span className="font-sans text-muted-foreground">{COST_DRIVER_LABELS[getValue()]}</span>
    ),
  }),
  particularHelper.accessor('rate', {
    header: 'Rate',
    meta: { align: 'end' },
    enableSorting: false,
    cell: ({ getValue }) => {
      const rate = getValue()
      return rate < 1 ? `₹${formatDecimal(rate)}` : formatCurrency(rate)
    },
  }),
])

export const getParticularRowId = (row: FinanceParticular) => row.id
