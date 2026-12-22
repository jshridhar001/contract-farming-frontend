import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { DataTable } from '@/components/shared/data-table/data-table'
import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatNumber } from '@/lib/format'
import { setMasterActiveMutationOptions } from '../api/masters.mutations'
import { MASTERS_PAGE_SIZE, masterListQueryOptions } from '../api/masters.queries'
import { STATUS_FILTERS, type MasterParams, type MasterRecord, type StatusFilter } from '../api/types'
import type { MasterResource } from '../lib/resource'
import { DeactivateMasterDialog } from './deactivate-master-dialog'
import { MasterFilterSelect } from './master-filter-select'
import { MasterFormDialog, type MasterFormTarget } from './master-form-dialog'
import { MasterRowActions } from './master-row-actions'

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'All statuses',
  active: 'Active',
  inactive: 'Inactive',
}

const statusItems = STATUS_FILTERS.map((status) => ({ value: status, label: STATUS_LABELS[status] }))

type MasterTabProps<TRow extends MasterRecord> = {
  resource: MasterResource<TRow>
  /** Required when the resource is season scoped. */
  season?: Season
}

export function MasterTab<TRow extends MasterRecord>({ resource, season }: MasterTabProps<TRow>) {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const q = useDebouncedValue(search.trim())
  const [status, setStatus] = useState<StatusFilter>('all')
  const [filterValues, setFilterValues] = useState<MasterParams>({})
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(MASTERS_PAGE_SIZE)
  const [formTarget, setFormTarget] = useState<MasterFormTarget<TRow> | null>(null)
  const [deactivateTarget, setDeactivateTarget] = useState<TRow | null>(null)
  const setActive = useMutation(setMasterActiveMutationOptions(queryClient, resource.key))

  const params = season ? { ...filterValues, farmingSeasonId: season.id } : filterValues
  const { data, isPending, isError, error, isPlaceholderData } = useQuery(
    masterListQueryOptions<TRow>(resource.key, { page, pageSize, q, status, params }),
  )

  const noun = resource.label.toLowerCase()
  const isFiltered = q !== '' || status !== 'all' || Object.keys(filterValues).length > 0

  const changeFilter = (param: string, value: string | undefined) => {
    setFilterValues((previous) => {
      const next = { ...previous }
      if (value) next[param] = value
      else delete next[param]
      for (const filter of resource.filters ?? []) {
        if (filter.dependsOn?.includes(param)) delete next[filter.param]
      }
      return next
    })
    setPage(1)
  }

  const toggleActive = (row: TRow) => {
    if (row.isActive) {
      setDeactivateTarget(row)
      return
    }
    setActive.mutate(
      { id: row.id, isActive: true },
      { onSuccess: () => toast.success(`${resource.label} reactivated`) },
    )
  }

  const confirmDeactivate = () => {
    if (!deactivateTarget) return
    setActive.mutate(
      { id: deactivateTarget.id, isActive: false },
      {
        onSuccess: () => {
          toast.success(`${resource.label} deactivated`)
          setDeactivateTarget(null)
        },
      },
    )
  }

  const helper = createAppColumnHelper<TRow>()
  const columns = [
    ...resource.columns,
    helper.display({
      id: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.isActive ? 'ACTIVE' : 'INACTIVE'} />,
    }),
    helper.display({
      id: 'updatedAt',
      header: 'Last updated',
      cell: ({ row }) => formatDate(row.original.updatedAt),
    }),
    helper.display({
      id: 'actions',
      header: () => <span className="sr-only">Actions</span>,
      meta: { align: 'end' },
      cell: ({ row }) => (
        <MasterRowActions
          name={resource.describe(row.original)}
          isActive={row.original.isActive}
          onEdit={() => setFormTarget({ mode: 'edit', row: row.original })}
          onToggleActive={() => toggleActive(row.original)}
        />
      ),
    }),
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="font-heading text-lg font-semibold tracking-tight">
            {resource.pluralLabel}
            {season && resource.seasonScoped && (
              <span className="font-normal text-muted-foreground"> · Season {season.name}</span>
            )}
          </h2>
          <p className="text-sm text-muted-foreground">{resource.description}</p>
        </div>
        <Button className="shrink-0" onClick={() => setFormTarget({ mode: 'create' })}>
          <Plus aria-hidden />
          Add {noun}
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <InputGroup className="sm:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder={resource.searchPlaceholder}
            aria-label={`Search ${resource.pluralLabel.toLowerCase()}`}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </InputGroup>
        {resource.filters?.map((filter) => (
          <MasterFilterSelect
            key={filter.param}
            filter={filter}
            filters={filterValues}
            onChange={(value) => changeFilter(filter.param, value)}
          />
        ))}
        <Select
          items={statusItems}
          value={status}
          onValueChange={(value) => {
            const next = STATUS_FILTERS.find((option) => option === value)
            if (next) {
              setStatus(next)
              setPage(1)
            }
          }}
        >
          <SelectTrigger aria-label="Filter by status" className="w-full sm:w-40">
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
        {data && (
          <span className="font-secondary text-sm text-muted-foreground tabular-nums sm:ml-auto">
            {formatNumber(data.pagination.total)}{' '}
            {data.pagination.total === 1 ? noun : resource.pluralLabel.toLowerCase()}
          </span>
        )}
      </div>

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load {resource.pluralLabel.toLowerCase()}</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            getRowId={(row) => row.id}
            isLoading={isPending}
            emptyMessage={
              isFiltered
                ? `No ${resource.pluralLabel.toLowerCase()} match your filters.`
                : `No ${resource.pluralLabel.toLowerCase()} yet. Use "Add ${noun}" to create the first one.`
            }
            serverPagination={
              data && {
                ...data.pagination,
                pageSize,
                onPageChange: setPage,
                onPageSizeChange: (size) => {
                  setPageSize(size)
                  setPage(1)
                },
              }
            }
          />
        </div>
      )}

      <MasterFormDialog
        resource={resource}
        target={formTarget}
        season={season}
        onClose={() => setFormTarget(null)}
      />
      <DeactivateMasterDialog
        name={deactivateTarget ? resource.describe(deactivateTarget) : null}
        noun={noun}
        isPending={setActive.isPending}
        onConfirm={confirmDeactivate}
        onClose={() => setDeactivateTarget(null)}
      />
    </div>
  )
}
