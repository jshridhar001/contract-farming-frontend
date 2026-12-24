import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { CircleAlert, UserPlus } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import { useRememberedState } from '@/stores/view-state-store'
import {
  reselectOnRosterMutationOptions,
  removeFromRosterMutationOptions,
  withdrawFromRosterMutationOptions,
} from '../api/farmers.mutations'
import { rosterQueryOptions } from '../api/farmers.queries'
import { ROSTER_STATUSES, type RosterEntry, type RosterStatus } from '../api/types'
import { AddToRosterDialog } from './add-to-roster-dialog'
import type { FarmerActions } from './farmer-actions'
import { RosterRowActions } from './farmer-row-actions'
import { contractedColumnPreferences } from './farmer-table/column-preferences'
import { farmerColumns } from './farmer-table/farmer-columns'
import { FarmerDataTable } from './farmer-table/farmer-data-table'
import { FarmerTableToolbar } from './farmer-table/farmer-table-toolbar'
import { dayLabel, localDayKey } from './farmer-table/labels'
import type { FarmerTableFeatures } from './farmer-table/table-features'
import { useFarmerTable } from './farmer-table/use-farmer-table'
import { RemoveFromRosterDialog, WithdrawFromRosterDialog } from './roster-dialogs'

type StatusFilter = RosterStatus | 'all'

const DEFAULT_STATUS: StatusFilter = 'SELECTED'

const statusItems: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'SELECTED', label: 'Contracted' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
  { value: 'all', label: 'All' },
]

const ROSTER_STATUS_LABELS: Record<RosterStatus, string> = {
  SELECTED: 'Contracted',
  WITHDRAWN: 'Withdrawn',
}

const helper = createColumnHelper<FarmerTableFeatures, RosterEntry>()

function ContractsCell({ entry }: { entry: RosterEntry }) {
  if (entry.contractCount === 0) {
    return <span className="font-sans text-muted-foreground">No contracts yet</span>
  }
  const totals = [
    entry.contractedAcres > 0 && `${formatDecimal(entry.contractedAcres)} acres`,
    entry.contractedBags > 0 && `${formatNumber(entry.contractedBags)} bags`,
  ].filter(Boolean)
  return (
    <div className="flex flex-col">
      <span className="tabular-nums">
        {formatNumber(entry.contractCount)} {entry.contractCount === 1 ? 'contract' : 'contracts'}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">{totals.join(' · ')}</span>
    </div>
  )
}

type ContractedFarmersTabProps = {
  season: Season
  actions: FarmerActions
}

export function ContractedFarmersTab({ season, actions }: ContractedFarmersTabProps) {
  const queryClient = useQueryClient()
  const viewKey = `farmers-contracted:${season.id}`
  const [search, setSearch] = useRememberedState(`${viewKey}:search`, '')
  const q = useDebouncedValue(search.trim())
  const [status, setStatus] = useRememberedState<StatusFilter>(`${viewKey}:status`, DEFAULT_STATUS)
  const [isAdding, setIsAdding] = useState(false)
  const [withdrawTarget, setWithdrawTarget] = useState<RosterEntry | null>(null)
  const [removeTarget, setRemoveTarget] = useState<RosterEntry | null>(null)
  const withdraw = useMutation(withdrawFromRosterMutationOptions(queryClient))
  const reselect = useMutation(reselectOnRosterMutationOptions(queryClient))
  const remove = useMutation(removeFromRosterMutationOptions(queryClient))

  const { data: entries = [], isPending, isError, error } = useQuery(
    rosterQueryOptions(season.id),
  )

  const selectedCount = entries.filter((entry) => entry.status === 'SELECTED').length
  const rows = entries.filter((entry) => status === 'all' || entry.status === status)
  const selectedFarmerIds = new Set(
    entries.filter((entry) => entry.status === 'SELECTED').map((entry) => entry.farmer.id),
  )

  const openWithdraw = (entry: RosterEntry) => {
    withdraw.reset()
    setWithdrawTarget(entry)
  }

  const confirmWithdraw = (remarks: string) => {
    if (!withdrawTarget) return
    withdraw.mutate(
      { id: withdrawTarget.id, ...(remarks ? { remarks } : {}) },
      { onSuccess: () => setWithdrawTarget(null) },
    )
  }

  const openRemove = (entry: RosterEntry) => {
    remove.reset()
    setRemoveTarget(entry)
  }

  const confirmRemove = () => {
    if (!removeTarget) return
    remove.mutate(removeTarget.id, { onSuccess: () => setRemoveTarget(null) })
  }

  const columns = helper.columns([
    ...farmerColumns(helper, (entry) => entry.farmer, actions.onView),
    helper.accessor('contractCount', {
      header: 'Contracts',
      sortFn: 'basic',
      meta: { filterLabel: 'Contracts' },
      cell: ({ row }) => <ContractsCell entry={row.original} />,
    }),
    helper.accessor('status', {
      id: 'seasonStatus',
      header: 'Season status',
      sortFn: 'text',
      meta: {
        filterLabel: 'Season status',
        filterValueFormatter: (value) =>
          value === 'SELECTED' || value === 'WITHDRAWN' ? ROSTER_STATUS_LABELS[value] : 'Blank',
      },
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge
            status={row.original.status}
            label={ROSTER_STATUS_LABELS[row.original.status]}
          />
          {row.original.remarks && (
            <span className="max-w-48 truncate font-sans text-xs text-muted-foreground">
              {row.original.remarks}
            </span>
          )}
        </div>
      ),
    }),
    helper.accessor((entry) => localDayKey(entry.createdAt), {
      id: 'addedAt',
      header: 'Added to season',
      sortFn: 'text',
      meta: { filterLabel: 'Added to season', filterValueFormatter: dayLabel },
      cell: ({ row }) => formatDate(row.original.createdAt),
    }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const entry = row.original
        return (
          <RosterRowActions
            name={entry.farmer.name}
            isWithdrawn={entry.status === 'WITHDRAWN'}
            onView={() => actions.onView(entry.farmer.id)}
            onEdit={() => actions.onEdit(entry.farmer.id)}
            onHistory={() => actions.onHistory(entry.farmer)}
            onWithdraw={() => openWithdraw(entry)}
            onReselect={() => reselect.mutate(entry.id)}
            onRemove={() => openRemove(entry)}
          />
        )
      },
    }),
  ])

  const table = useFarmerTable({
    data: rows,
    columns,
    getRowId: (entry) => entry.id,
    search: q,
    preferences: contractedColumnPreferences,
    viewKey,
  })
  const isFiltered = q !== '' || status !== 'all' || table.state.columnFilters.length > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-heading text-lg font-semibold tracking-tight">
            Contracted farmers
            <span className="font-normal text-muted-foreground"> · Season {season.name}</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Farmers taking part in season {season.name}. Seed contracts, dispatches and field work
            this season can only be recorded for farmers on this list.
            {!isPending &&
              ` ${formatNumber(selectedCount)} contracted${
                entries.length > selectedCount
                  ? `, ${formatNumber(entries.length - selectedCount)} withdrawn`
                  : ''
              }.`}
          </p>
        </div>
        <Button
          className="shrink-0"
          disabled={!season.isActive}
          title={season.isActive ? undefined : `Season ${season.name} is inactive`}
          onClick={() => setIsAdding(true)}
        >
          <UserPlus aria-hidden />
          Add farmers to season
        </Button>
      </div>

      <FarmerTableToolbar
        table={table}
        preferences={contractedColumnPreferences}
        search={search}
        onSearchChange={setSearch}
        searchLabel="Search contracted farmers"
        isLoading={isPending}
        quickFilters={{
          isActive: status !== DEFAULT_STATUS,
          onClear: () => setStatus(DEFAULT_STATUS),
        }}
      >
        <Select
          items={statusItems}
          value={status}
          onValueChange={(value) => {
            const next = ROSTER_STATUSES.find((option) => option === value)
            setStatus(next ?? 'all')
            table.setPageIndex(0)
          }}
        >
          <SelectTrigger aria-label="Filter by season status" className="w-full lg:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FarmerTableToolbar>

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load the season's farmers</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <FarmerDataTable
          table={table}
          isLoading={isPending}
          emptyMessage={
            isFiltered && entries.length > 0
              ? 'No farmers match your filters.'
              : `No farmers in season ${season.name} yet. Use "Add farmers to season" to pick them from the farmers master.`
          }
        />
      )}

      <AddToRosterDialog
        open={isAdding}
        season={season}
        excludeFarmerIds={selectedFarmerIds}
        onClose={() => setIsAdding(false)}
      />
      <WithdrawFromRosterDialog
        name={withdrawTarget?.farmer.name ?? null}
        seasonName={season.name}
        isPending={withdraw.isPending}
        error={withdraw.error?.message ?? null}
        onConfirm={confirmWithdraw}
        onClose={() => setWithdrawTarget(null)}
      />
      <RemoveFromRosterDialog
        name={removeTarget?.farmer.name ?? null}
        seasonName={season.name}
        isPending={remove.isPending}
        error={remove.error?.message ?? null}
        onConfirm={confirmRemove}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  )
}
