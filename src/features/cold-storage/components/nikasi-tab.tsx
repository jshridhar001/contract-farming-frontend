import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { ExportReportButton } from '@/components/shared/export-report-button'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { Button } from '@/components/ui/button'
import { RecordActions } from '@/features/activity-log/components/record-actions'
import { nikasiColumnPreferences } from '@/features/farmers/components/farmer-table/column-preferences'
import { FarmerDataTable } from '@/features/farmers/components/farmer-table/farmer-data-table'
import { FarmerTableToolbar } from '@/features/farmers/components/farmer-table/farmer-table-toolbar'
import { tableReportSnapshot } from '@/features/farmers/components/farmer-table/table-report'
import type { FarmerTableFeatures } from '@/features/farmers/components/farmer-table/table-features'
import { useFarmerTable } from '@/features/farmers/components/farmer-table/use-farmer-table'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import { cancelNikasiMutationOptions } from '../api/cold-storage.mutations'
import type { NikasiGatePass, NikasiStatus } from '../api/types'
import { stockLabel } from '../lib/summary'
import { CancelNikasiDialog } from './cancel-nikasi-dialog'
import { nikasiColumns } from './cold-storage-columns'

type StatusFilter = NikasiStatus | 'all'

const STATUS_OPTIONS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const NIKASI_NOUN = { singular: 'gate pass', plural: 'gate passes' }
const FACILITY_GROUP = { columnId: 'facility', label: 'facility' }

const helper = createColumnHelper<FarmerTableFeatures, NikasiGatePass>()

type NikasiTabProps = {
  season: Season
  /** Names this table's remembered settings. */
  viewKey: string
  passes: NikasiGatePass[]
  onEdit: (pass: NikasiGatePass) => void
  onHistory: (pass: NikasiGatePass) => void
}

export function NikasiTab({ season, viewKey, passes, onEdit, onHistory }: NikasiTabProps) {
  const queryClient = useQueryClient()
  const cancel = useMutation(cancelNikasiMutationOptions(queryClient))
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())
  const [status, setStatus] = useRememberedState<StatusFilter>(`${viewKey}:status`, 'all')
  const [cancelTarget, setCancelTarget] = useState<NikasiGatePass | null>(null)
  const rows = passes.filter((pass) => status === 'all' || pass.status === status)

  const columns = helper.columns([
    ...nikasiColumns,
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row: { original: pass } }) => (
        <div className="flex items-center justify-end gap-1">
          {pass.status === 'ACTIVE' && (
            <Button
              variant="ghost"
              size="sm"
              className="font-sans"
              disabled={!season.isActive}
              aria-label={`Cancel gate pass of ${pass.bags} bags, ${stockLabel(pass)}`}
              onClick={() => {
                cancel.reset()
                setCancelTarget(pass)
              }}
            >
              Cancel gate pass
            </Button>
          )}
          <RecordActions
            name={`gate pass of ${pass.bags} bags, ${stockLabel(pass)}`}
            canEdit={season.isActive && pass.status === 'ACTIVE'}
            onEdit={() => onEdit(pass)}
            onHistory={() => onHistory(pass)}
          />
        </div>
      ),
    }),
  ])

  const table = useFarmerTable({
    data: rows,
    columns,
    getRowId: (pass) => pass.id,
    search: q,
    preferences: nikasiColumnPreferences,
    viewKey,
  })

  return (
    <div className="flex flex-col gap-4">
      <FarmerTableToolbar
        table={table}
        preferences={nikasiColumnPreferences}
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          table.setPageIndex(0)
        }}
        searchLabel="Search nikasi gate passes"
        isLoading={false}
        noun={NIKASI_NOUN}
        quickGroup={FACILITY_GROUP}
        quickFilters={{ isActive: status !== 'all', onClear: () => setStatus('all') }}
      >
        <SegmentedControl
          label="Filter by status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(next) => {
            setStatus(next)
            table.setPageIndex(0)
          }}
        />
        <ExportReportButton
          disabled={table.getFilteredRowModel().rows.length === 0}
          snapshot={() =>
            tableReportSnapshot(table, {
              title: 'Nikasi',
              season: season.name,
              fileName: `nikasi-${season.name}`,
              extraFilters:
                status === 'all'
                  ? []
                  : [`Status: ${STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status}`],
            })
          }
        />
      </FarmerTableToolbar>
      <FarmerDataTable
        table={table}
        emptyMessage={
          passes.length > 0
            ? 'No gate passes match your filters.'
            : `Nothing has been taken out in season ${season.name} yet.`
        }
      />
      {rows.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Bag totals count active gate passes only. Cancelled passes returned their bags to stock.
        </p>
      )}

      <CancelNikasiDialog
        pass={cancelTarget}
        isPending={cancel.isPending}
        error={cancel.error?.message ?? null}
        onConfirm={() => {
          if (!cancelTarget) return
          cancel.mutate(cancelTarget.id, { onSuccess: () => setCancelTarget(null) })
        }}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  )
}
