import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChartNoAxesColumn, CircleAlert, ClipboardList, Plus, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { stockTransfersQueryOptions } from '../api/queries'
import { TRANSFER_TABS, type StockTransferSearch } from '../schemas'
import { EntriesTab } from './entries-tab'
import { OverviewTab } from './overview-tab'
import { ReportTab } from './report-tab'

type TransfersPageProps = {
  search: StockTransferSearch
  onSearchChange: (patch: StockTransferSearch) => void
}

export function StockTransfersPage({ search, onSearchChange }: TransfersPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Stock transfers"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so transfers can be viewed but not added.`
            : `Bags moved from one farmer to another in season ${selectedSeason}.`
        }
        actions={
          season?.isActive ? (
            <Link to="/admin/stock-transfers/new" className={buttonVariants()}>
              <Plus aria-hidden />
              Add transfer
            </Link>
          ) : (
            <Button disabled>
              <Plus aria-hidden />
              Add transfer
            </Button>
          )
        }
      />
      <SeasonGate missingDescription="Stock transfers belong to a season. Create the season to start recording them.">
        {(current) => (
          <SeasonTransfers season={current} search={search} onSearchChange={onSearchChange} />
        )}
      </SeasonGate>
    </div>
  )
}

function SeasonTransfers({
  season,
  search,
  onSearchChange,
}: TransfersPageProps & { season: Season }) {
  const { data, error, isFetching, refetch } = useQuery(stockTransfersQueryOptions(season))
  const viewKey = `stock-transfers:${season.id}`

  if (!data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading stock transfers">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load stock transfers</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <Tabs
      value={search.tab ?? 'overview'}
      onValueChange={(value) => {
        const next = TRANSFER_TABS.find((candidate) => candidate === value)
        if (next) onSearchChange({ tab: next === 'overview' ? undefined : next })
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="overview" className="px-3">
          <ChartNoAxesColumn aria-hidden />
          Overview
        </TabsTrigger>
        <TabsTrigger value="report" className="px-3">
          <ClipboardList aria-hidden />
          Report
        </TabsTrigger>
        <TabsTrigger value="entries" className="px-3">
          <TableProperties aria-hidden />
          Data entries
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="min-w-0">
        <OverviewTab
          season={season.name}
          viewKey={viewKey}
          transfers={data}
          groupBy={search.by ?? 'fromFarmer'}
          onGroupByChange={(by) => onSearchChange({ by: by === 'fromFarmer' ? undefined : by })}
        />
      </TabsContent>
      <TabsContent value="report" className="min-w-0">
        <ReportTab season={season.name} viewKey={viewKey} transfers={data} />
      </TabsContent>
      <TabsContent value="entries" className="min-w-0">
        <EntriesTab season={season.name} viewKey={viewKey} transfers={data} />
      </TabsContent>
    </Tabs>
  )
}
