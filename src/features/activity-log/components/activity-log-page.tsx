import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, History, Search } from 'lucide-react'
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination'
import { PageHeader } from '@/components/shared/page-header'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { DatePickerInput } from '@/components/ui/date-picker-input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { OptionSelect } from '@/features/seed-contracts/components/summary-filters-bar'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDateOnlyString, parseDateOnlyString } from '@/lib/date-only'
import { cn } from '@/lib/utils'
import { useRememberedState } from '@/stores/view-state-store'
import { activityActorsQueryOptions, activityLogQueryOptions } from '../api/activity-log.queries'
import { HISTORY_ACTIONS, HISTORY_MODULES, type ActivityFilters } from '../api/types'
import { ACTION_LABELS, ENTITY_LABELS, MODULE_LABELS } from '../lib/labels'
import { ActivityFeed } from './activity-feed'
import { HistorySheet, type HistoryTarget } from './history-sheet'

const ALL = 'all'

const MODULE_OPTIONS = [
  { value: ALL, label: 'All modules' },
  ...HISTORY_MODULES.map((value) => ({ value, label: MODULE_LABELS[value] })),
]
const ACTION_OPTIONS = [
  { value: ALL, label: 'All changes' },
  ...HISTORY_ACTIONS.map((value) => ({ value, label: ACTION_LABELS[value] })),
]

type ActivityView = { filters: ActivityFilters; page: number }
const DEFAULT_VIEW: ActivityView = { filters: {}, page: 1 }

export function ActivityLogPage() {
  const [{ filters, page }, setView] = useRememberedState('activity-log', DEFAULT_VIEW)
  const [target, setTarget] = useState<HistoryTarget | null>(null)
  const { q = '', ...choices } = filters
  const search = useDebouncedValue(q.trim())
  const actors = useQuery(activityActorsQueryOptions())
  const log = useQuery(activityLogQueryOptions({ ...choices, ...(search && { q: search }) }, page))

  // Other filters show different entries, so the page starts over.
  const setFilters = (next: ActivityFilters) => setView({ filters: next, page: 1 })
  const setPage = (next: number) => setView({ filters, page: next })
  const isFiltered = Object.values(filters).some(Boolean)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Activity log"
        description="Who changed what, and when, across farmers, seed contracts, seed requisitions, cold storage, seed dispatches, stock transfers, masters and access control."
      />

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          <InputGroup className="max-lg:col-span-2">
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search the activity log"
              placeholder="Search"
              maxLength={100}
              value={q}
              onChange={(event) => setFilters({ ...filters, q: event.target.value })}
            />
          </InputGroup>
          <OptionSelect
            label="Module"
            options={MODULE_OPTIONS}
            value={filters.module ?? ALL}
            onChange={(value) =>
              setFilters({ ...filters, module: HISTORY_MODULES.find((name) => name === value) })
            }
          />
          <OptionSelect
            label="Kind of change"
            options={ACTION_OPTIONS}
            value={filters.action ?? ALL}
            onChange={(value) =>
              setFilters({ ...filters, action: HISTORY_ACTIONS.find((name) => name === value) })
            }
          />
          <OptionSelect
            label="Changed by"
            options={[
              { value: ALL, label: 'Everyone' },
              ...(actors.data ?? []).map(({ id, name }) => ({ value: id, label: name })),
            ]}
            value={filters.actorId ?? ALL}
            onChange={(value) =>
              setFilters({ ...filters, actorId: value === ALL ? undefined : value })
            }
            className="w-full max-lg:col-span-2"
          />
          <DateFilter
            label="From"
            value={filters.from}
            max={filters.to}
            onChange={(from) => setFilters({ ...filters, from })}
          />
          <DateFilter
            label="To"
            value={filters.to}
            min={filters.from}
            onChange={(to) => setFilters({ ...filters, to })}
          />
        </div>
        {isFiltered && (
          <Button variant="outline" className="w-fit" onClick={() => setFilters({})}>
            Clear filters
          </Button>
        )}

        {log.error ? (
          <div className="flex flex-col items-start gap-3">
            <Alert variant="destructive">
              <CircleAlert />
              <AlertTitle>Could not load the activity log</AlertTitle>
              <AlertDescription>{log.error.message}</AlertDescription>
            </Alert>
            <Button
              variant="outline"
              disabled={log.isFetching}
              onClick={() => void log.refetch()}
            >
              {log.isFetching ? 'Trying again…' : 'Try again'}
            </Button>
          </div>
        ) : !log.data ? (
          <Skeleton
            className="h-96 w-full rounded-xl"
            role="status"
            aria-label="Loading the activity log"
          />
        ) : log.data.items.length === 0 ? (
          <Empty className="rounded-xl py-16 ring-1 ring-foreground/10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <History />
              </EmptyMedia>
              <EmptyTitle>{isFiltered ? 'No changes match' : 'No changes recorded yet'}</EmptyTitle>
              <EmptyDescription>
                {isFiltered
                  ? 'Try other filters or clear them.'
                  : 'Changes to farmers, seed contracts, seed requisitions, cold storage, seed dispatches, stock transfers, masters and access control will appear here.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div
            className={cn(
              'overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-opacity [&_section:first-child>h3]:border-t-0',
              log.isPlaceholderData && 'opacity-60',
            )}
            aria-busy={log.isPlaceholderData}
          >
            <ActivityFeed
              entries={log.data.items}
              onShowRecord={({ module, entityId, entityType }) => {
                if (!entityId) return
                setTarget({ module, entityId, noun: ENTITY_LABELS[entityType] })
              }}
            />
            <DataTablePagination
              pageIndex={log.data.pagination.page - 1}
              pageSize={log.data.pagination.pageSize}
              pageCount={log.data.pagination.totalPages}
              rowCount={log.data.pagination.total}
              canPrevious={page > 1 && !log.isPlaceholderData}
              canNext={page < log.data.pagination.totalPages && !log.isPlaceholderData}
              onPrevious={() => setPage(page - 1)}
              onNext={() => setPage(page + 1)}
            />
          </div>
        )}
      </div>

      <HistorySheet target={target} onClose={() => setTarget(null)} />
    </div>
  )
}

function DateFilter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: string | undefined
  min?: string | undefined
  max?: string | undefined
  onChange: (value: string | undefined) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-2">
      <span className="shrink-0">{label}</span>
      <DatePickerInput
        id={`activity-log-${label.toLowerCase()}`}
        aria-label={label}
        className="min-w-0 text-foreground"
        value={value ? parseDateOnlyString(value) : undefined}
        min={min}
        max={max}
        onChange={(date) => onChange(date ? formatDateOnlyString(date) : undefined)}
      />
    </label>
  )
}
