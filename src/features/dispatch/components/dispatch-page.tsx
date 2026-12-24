import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChartNoAxesColumn, CircleAlert, Clock, Plus, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { masterListQueryOptions } from '@/features/masters/api/masters.queries'
import type { VarietySeedSize } from '@/features/masters/api/types'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { seedRequisitionsQueryOptions } from '@/features/seed-requisitions/api/seed-requisitions.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { seedDispatchesQueryOptions } from '../api/dispatch.queries'
import { toSizeOption } from '../lib/dispatchable'
import { DISPATCH_TABS, type DispatchSearch } from '../schemas'
import { AwaitingTab } from './awaiting-tab'
import { EntriesTab } from './entries-tab'
import { OverviewTab } from './overview-tab'

type DispatchPageProps = {
  search: DispatchSearch
  onSearchChange: (patch: DispatchSearch) => void
}

export function DispatchPage({ search, onSearchChange }: DispatchPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seed dispatch"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so dispatches can be viewed but not added.`
            : `Trucks carrying seed to farmers in season ${selectedSeason}.`
        }
        actions={
          season?.isActive ? (
            <Link to="/admin/dispatch/new" className={buttonVariants()}>
              <Plus aria-hidden />
              Add dispatch
            </Link>
          ) : (
            <Button disabled>
              <Plus aria-hidden />
              Add dispatch
            </Button>
          )
        }
      />
      <SeasonGate missingDescription="Seed dispatches belong to a season. Create the season to start recording them.">
        {(current) => (
          <SeasonDispatches
            season={current}
            search={search}
            onSearchChange={onSearchChange}
          />
        )}
      </SeasonGate>
    </div>
  )
}

function SeasonDispatches({
  season,
  search,
  onSearchChange,
}: DispatchPageProps & { season: Season }) {
  const dispatches = useQuery(seedDispatchesQueryOptions(season.id))
  const requisitions = useQuery(seedRequisitionsQueryOptions(season.id))
  const sizes = useQuery(
    masterListQueryOptions<VarietySeedSize>('variety-seed-sizes', { farmingSeasonId: season.id }),
  )
  const viewKey = `dispatch:${season.id}`
  const queries = [dispatches, requisitions, sizes]
  const error = queries.find((query) => query.error)?.error

  if (!dispatches.data || !requisitions.data || !sizes.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading seed dispatches">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = queries.some((query) => query.isFetching)
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load seed dispatches</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            for (const query of queries) if (query.error) void query.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <Tabs
      value={search.tab ?? 'overview'}
      onValueChange={(value) => {
        const next = DISPATCH_TABS.find((candidate) => candidate === value)
        if (next) onSearchChange({ tab: next === 'overview' ? undefined : next })
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="overview" className="px-3">
          <ChartNoAxesColumn aria-hidden />
          Overview
        </TabsTrigger>
        <TabsTrigger value="awaiting" className="px-3">
          <Clock aria-hidden />
          Awaiting dispatch
        </TabsTrigger>
        <TabsTrigger value="entries" className="px-3">
          <TableProperties aria-hidden />
          Data entries
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="min-w-0">
        <OverviewTab
          season={season}
          viewKey={`${viewKey}:overview`}
          dispatches={dispatches.data}
          requisitions={requisitions.data}
          sizes={sizes.data.map(toSizeOption)}
          groupBy={search.by ?? 'farmer'}
          onGroupByChange={(by) => onSearchChange({ by: by === 'farmer' ? undefined : by })}
        />
      </TabsContent>
      <TabsContent value="awaiting" className="min-w-0">
        <AwaitingTab
          viewKey={`${viewKey}:awaiting`}
          dispatches={dispatches.data}
          requisitions={requisitions.data}
          sizes={sizes.data.map(toSizeOption)}
        />
      </TabsContent>
      <TabsContent value="entries" className="min-w-0">
        <EntriesTab
          season={season.name}
          viewKey={viewKey}
          dispatches={dispatches.data}
          view={search.view ?? 'trucks'}
          onViewChange={(view) => onSearchChange({ view: view === 'trucks' ? undefined : view })}
        />
      </TabsContent>
    </Tabs>
  )
}
