import { useState } from 'react'
import { createColumnHelper } from '@tanstack/react-table'
import { Eye } from 'lucide-react'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { Button } from '@/components/ui/button'
import { dispatchTruckColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import type { SeedDispatch, SeedDispatchStatus } from '../api/types'
import { DISPATCH_STATUS_LABELS } from '../lib/summary'
import { truckColumns } from './dispatch-columns'
import { DispatchSheet } from './dispatch-sheet'

type StatusFilter = SeedDispatchStatus | 'all'

const STATUS_FILTERS: ReadonlyArray<StatusFilter> = ['all', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED']

const TRUCK_NOUN = { singular: 'truck', plural: 'trucks' }
const DESTINATION_GROUP = { columnId: 'toLocation', label: 'destination' }

const helper = createColumnHelper<FarmerTableFeatures, SeedDispatch>()

type TrucksTabProps = {
  season: string
  /** Names this table's remembered settings. */
  viewKey: string
  dispatches: SeedDispatch[]
}

export function TrucksTab({ season, viewKey, dispatches }: TrucksTabProps) {
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())
  const [status, setStatus] = useRememberedState<StatusFilter>(`${viewKey}:status`, 'all')
  const [viewed, setViewed] = useState<SeedDispatch | null>(null)

  const withStatus = (value: StatusFilter) =>
    value === 'all' ? dispatches : dispatches.filter((dispatch) => dispatch.status === value)
  const rows = withStatus(status)

  const columns = helper.columns([
    ...truckColumns,
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: dispatch } }) => (
        <Button
          variant="ghost"
          size="icon-sm"
          title="View"
          aria-label={`View truck ${dispatch.truckNumber}, ${formatDate(dispatch.dispatchDate)}`}
          onClick={() => setViewed(dispatch)}
        >
          <Eye />
        </Button>
      ),
    }),
  ])

  const table = useFarmerTable({
    data: rows,
    columns,
    getRowId: (dispatch) => dispatch.id,
    search: q,
    preferences: dispatchTruckColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={dispatchTruckColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search trucks"
        isLoading={false}
        noun={TRUCK_NOUN}
        quickGroup={DESTINATION_GROUP}
        quickFilters={{ isActive: status !== 'all', onClear: () => setStatus('all') }}
      >
        <div className="max-w-full overflow-x-auto whitespace-nowrap">
          <SegmentedControl
            label="Filter by status"
            options={STATUS_FILTERS.map((value) => ({
              value,
              label: (
                <>
                  {value === 'all' ? 'All' : DISPATCH_STATUS_LABELS[value]}
                  <span className="font-secondary text-xs tabular-nums">
                    {formatNumber(withStatus(value).length)}
                  </span>
                </>
              ),
            }))}
            value={status}
            onChange={(next) => {
              setStatus(next)
              table.setPageIndex(0)
            }}
          />
        </div>
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Dispatch trucks',
              season,
              fileName: `dispatch-trucks-${season}`,
              extraFilters: status === 'all' ? [] : [`Status: ${DISPATCH_STATUS_LABELS[status]}`],
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          dispatches.length > 0
            ? 'No trucks match your filters.'
            : `No seed has been dispatched in season ${season} yet.`
        }
      />
      {rows.length > 0 && (
        <p className="text-xs text-muted-foreground">Totals leave out cancelled trucks.</p>
      )}

      <DispatchSheet dispatch={viewed} onClose={() => setViewed(null)} />
    </div>
  )
}
