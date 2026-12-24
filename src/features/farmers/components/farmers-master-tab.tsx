import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createColumnHelper } from '@tanstack/react-table'
import { CircleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useRememberedState } from '@/stores/view-state-store'
import { addToRosterMutationOptions } from '../api/farmers.mutations'
import { farmersQueryOptions } from '../api/farmers.queries'
import type { Farmer, FarmerStatus } from '../api/types'
import type { FarmerActions } from './farmer-actions'
import { FarmerRowActions } from './farmer-row-actions'
import { masterColumnPreferences } from './farmer-table/column-preferences'
import { farmerColumns } from './farmer-table/farmer-columns'
import { FarmerDataTable } from './farmer-table/farmer-data-table'
import { FarmerTableToolbar } from './farmer-table/farmer-table-toolbar'
import type { FarmerTableFeatures } from './farmer-table/table-features'
import { useFarmerTable } from './farmer-table/use-farmer-table'

const FARMER_STATUS_LABELS: Record<FarmerStatus, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  BLACKLISTED: 'Blacklisted',
}

const SEASON_STATUS_LABELS = { SELECTED: 'Contracted', WITHDRAWN: 'Withdrawn', '': 'Not this season' }

const VIEW_KEY = 'farmers-master'

const helper = createColumnHelper<FarmerTableFeatures, Farmer>()

type FarmersMasterTabProps = {
  /** The working season, when it has been created; drives the season column. */
  season: Season | undefined
  actions: FarmerActions
}

export function FarmersMasterTab({ season, actions }: FarmersMasterTabProps) {
  const queryClient = useQueryClient()
  const [search, setSearch] = useRememberedState(`${VIEW_KEY}:search`, '')
  const q = useDebouncedValue(search.trim())
  const addToRoster = useMutation(addToRosterMutationOptions(queryClient))

  const { data: farmers = [], isPending, isError, error } = useQuery(
    farmersQueryOptions(season?.id),
  )

  const addToSeason = (farmer: Farmer) => {
    if (!season) return
    addToRoster.mutate(
      { farmingSeasonId: season.id, farmerIds: [farmer.id] },
      { onSuccess: () => toast.success(`${farmer.name} added to season ${season.name}`) },
    )
  }

  const addToSeasonLabel = (farmer: Farmer) => {
    if (!season || farmer.status !== 'ACTIVE' || farmer.rosterStatus === 'SELECTED') return
    return farmer.rosterStatus === 'WITHDRAWN'
      ? `Select again for ${season.name}`
      : `Add to season ${season.name}`
  }

  const columns = helper.columns([
    ...farmerColumns(helper, (farmer) => farmer, actions.onView),
    helper.accessor('status', {
      header: 'Status',
      sortFn: 'text',
      meta: {
        filterLabel: 'Status',
        filterValueFormatter: (value) =>
          value === 'ACTIVE' || value === 'INACTIVE' || value === 'BLACKLISTED'
            ? FARMER_STATUS_LABELS[value]
            : 'Blank',
      },
      cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    }),
    ...(season
      ? [
          helper.accessor((farmer) => farmer.rosterStatus ?? '', {
            id: 'season',
            header: `Season ${season.name}`,
            sortFn: 'text',
            meta: {
              filterLabel: `Season ${season.name}`,
              filterValueFormatter: (value) =>
                value === 'SELECTED' || value === 'WITHDRAWN' || value === ''
                  ? SEASON_STATUS_LABELS[value]
                  : String(value),
            },
            cell: ({ getValue }) => {
              const status = getValue()
              return status ? (
                <StatusBadge status={status} label={SEASON_STATUS_LABELS[status]} />
              ) : (
                <span className="font-sans text-muted-foreground">Not this season</span>
              )
            },
          }),
        ]
      : []),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      enableHiding: false,
      enableGrouping: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const farmer = row.original
        const ref = { id: farmer.id, name: farmer.name, status: farmer.status }
        return (
          <FarmerRowActions
            name={farmer.name}
            onView={() => actions.onView(farmer.id)}
            onEdit={() => actions.onEdit(farmer.id)}
            onHistory={() => actions.onHistory(farmer)}
            onChangeStatus={() => actions.onChangeStatus(ref)}
            onDelete={() => actions.onDelete(ref)}
            addToSeasonLabel={addToSeasonLabel(farmer)}
            onAddToSeason={() => addToSeason(farmer)}
          />
        )
      },
    }),
  ])

  const table = useFarmerTable({
    data: farmers,
    columns,
    getRowId: (farmer) => farmer.id,
    search: q,
    preferences: masterColumnPreferences,
    viewKey: VIEW_KEY,
  })
  const isFiltered = q !== '' || table.state.columnFilters.length > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="font-heading text-lg font-semibold tracking-tight">Farmers master</h2>
        <p className="text-sm text-muted-foreground">
          Every farmer we have worked with, in any season. Farmers stay here for good; retire them
          with a status instead of deleting them.
        </p>
      </div>

      <FarmerTableToolbar
        table={table}
        preferences={masterColumnPreferences}
        search={search}
        onSearchChange={setSearch}
        searchLabel="Search farmers"
        isLoading={isPending}
      />

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load farmers</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <FarmerDataTable
          table={table}
          isLoading={isPending}
          emptyMessage={
            isFiltered && farmers.length > 0
              ? 'No farmers match your filters.'
              : 'No farmers yet. Use "Add farmer" to register the first one.'
          }
        />
      )}
    </div>
  )
}
