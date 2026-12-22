import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarPlus, CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { DataTable } from '@/components/shared/data-table/data-table'
import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DeactivateMasterDialog } from '@/features/masters/components/deactivate-master-dialog'
import { DeleteMasterDialog } from '@/features/masters/components/delete-master-dialog'
import type { MasterTabKey } from '@/features/masters/schemas'
import { formatDate, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useSelectedSeason, useSetSelectedSeason } from '@/stores/session-store'
import {
  deleteSeasonMutationOptions,
  seasonStartYear,
  seasonsQueryOptions,
  setSeasonActiveMutationOptions,
  type Season,
} from '../api/seasons.queries'
import { CreateSeasonDialog } from './create-season-dialog'
import { SeasonRowActions } from './season-row-actions'

/** Dates are `YYYY-MM-DD`, so they compare as strings. */
function isCurrent(season: Season, today: string) {
  return season.startDate <= today && today <= season.endDate
}

const SETUP_ITEMS: ReadonlyArray<{
  label: string
  tab: MasterTabKey
  count: (season: Season) => number
}> = [
  { label: 'Seed rates', tab: 'variety-seed-sizes', count: (season) => season.varietySeedSizeCount },
  {
    label: 'Finance particulars',
    tab: 'finance-particulars',
    count: (season) => season.financeParticularCount,
  },
  {
    label: 'Task overrides',
    tab: 'task-schedule',
    count: (season) => season.taskScheduleOverrideCount,
  },
]

/** Masters settings tabs follow the working season, so switch to this one before opening them. */
function SetupCell({ season, onOpen }: { season: Season; onOpen: () => void }) {
  return (
    <div className="flex flex-col gap-0.5 font-sans text-sm">
      {SETUP_ITEMS.map((item) => {
        const count = item.count(season)
        return (
          <Link
            key={item.tab}
            to="/admin/masters"
            search={{ tab: item.tab }}
            onClick={onOpen}
            className={cn(
              'w-fit underline-offset-4 hover:underline',
              count === 0 && 'text-muted-foreground',
            )}
          >
            <span className="tabular-nums">{formatNumber(count)}</span> {item.label.toLowerCase()}
          </Link>
        )
      })}
    </div>
  )
}

export function SeasonsPage() {
  const queryClient = useQueryClient()
  const { data: seasons = [], isPending, isError, error } = useQuery(seasonsQueryOptions())
  const selectedSeason = useSelectedSeason()
  const setSelectedSeason = useSetSelectedSeason()
  const setActive = useMutation(setSeasonActiveMutationOptions(queryClient))
  const remove = useMutation(deleteSeasonMutationOptions(queryClient))
  const [isCreating, setIsCreating] = useState(false)
  const [deactivateTarget, setDeactivateTarget] = useState<Season | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Season | null>(null)

  const [today] = useState(() => new Date().toLocaleDateString('en-CA'))
  const existingStartYears = new Set(
    seasons.map((season) => seasonStartYear(season.name)).filter((year) => year !== undefined),
  )

  const switchTo = (season: Season) => {
    if (season.name === selectedSeason) return
    setSelectedSeason(season.name)
    toast.success(`Switched to season ${season.name}`)
  }

  const toggleActive = (season: Season) => {
    if (season.isActive) {
      setDeactivateTarget(season)
      return
    }
    setActive.mutate(
      { id: season.id, isActive: true },
      { onSuccess: () => toast.success(`Season ${season.name} reactivated`) },
    )
  }

  const confirmDeactivate = () => {
    if (!deactivateTarget) return
    setActive.mutate(
      { id: deactivateTarget.id, isActive: false },
      {
        onSuccess: () => {
          toast.success(`Season ${deactivateTarget.name} deactivated`)
          setDeactivateTarget(null)
        },
      },
    )
  }

  const openDelete = (season: Season) => {
    remove.reset()
    setDeleteTarget(season)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    remove.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })
  }

  const helper = createAppColumnHelper<Season>()
  const columns = helper.columns([
    helper.accessor('name', {
      header: 'Season',
      sortFn: 'text',
      cell: ({ row, getValue }) => (
        <div className="flex flex-wrap items-center gap-2 font-sans">
          <span className="font-medium">{getValue()}</span>
          {isCurrent(row.original, today) && <StatusBadge status="CURRENT" />}
          {row.original.name === selectedSeason && <Badge variant="outline">Working season</Badge>}
        </div>
      ),
    }),
    helper.accessor('startDate', {
      id: 'period',
      header: 'Period',
      sortFn: 'text',
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatDate(row.original.startDate)} – {formatDate(row.original.endDate)}
        </span>
      ),
    }),
    helper.display({
      id: 'setup',
      header: 'Set-up',
      cell: ({ row }) => (
        <SetupCell season={row.original} onOpen={() => setSelectedSeason(row.original.name)} />
      ),
    }),
    helper.accessor((season) => (season.isActive ? 'ACTIVE' : 'INACTIVE'), {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      cell: ({ row }) => (
        <SeasonRowActions
          name={row.original.name}
          isActive={row.original.isActive}
          isSelected={row.original.name === selectedSeason}
          onSwitch={() => switchTo(row.original)}
          onToggleActive={() => toggleActive(row.original)}
          onDelete={() => openDelete(row.original)}
        />
      ),
    }),
  ])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seasons"
        description="Crop years from 1 July to 30 June. Almost every record belongs to a season, and the switcher in the header picks the season you are working in."
        actions={
          <Button onClick={() => setIsCreating(true)}>
            <CalendarPlus aria-hidden />
            Add season
          </Button>
        }
      />

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load seasons</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={seasons}
          getRowId={(season) => season.id}
          isLoading={isPending}
          emptyMessage='No seasons yet. Use "Add season" to create the first one.'
        />
      )}

      <CreateSeasonDialog
        open={isCreating}
        existingStartYears={existingStartYears}
        onClose={() => setIsCreating(false)}
        onCreated={(name) => {
          if (seasons.length === 0) setSelectedSeason(name)
        }}
      />
      <DeactivateMasterDialog
        name={deactivateTarget ? `season ${deactivateTarget.name}` : null}
        noun="season"
        isPending={setActive.isPending}
        onConfirm={confirmDeactivate}
        onClose={() => setDeactivateTarget(null)}
      />
      <DeleteMasterDialog
        name={deleteTarget ? `season ${deleteTarget.name}` : null}
        noun="season"
        isPending={remove.isPending}
        error={remove.error?.message ?? null}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
