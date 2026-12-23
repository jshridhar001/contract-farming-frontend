import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, FilePlus2, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { seedContractsQueryOptions } from '../api/seed-contracts.queries'
import { EMPTY_FILTERS } from '../lib/filters'
import { SEED_CONTRACT_TABS, type SeedContractsSearch } from '../schemas'
import { AddContractSheet } from './add-contract-sheet'
import { EntriesTab } from './entries-tab'
import { OverviewTab } from './overview-tab'

type SeedContractsPageProps = {
  search: SeedContractsSearch
  onSearchChange: (patch: SeedContractsSearch) => void
}

export function SeedContractsPage({ search, onSearchChange }: SeedContractsPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [isAdding, setIsAdding] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seed contracts"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so contracts can be viewed but not added.`
            : `Acres and bags contracted with farmers for season ${selectedSeason}.`
        }
        actions={
          <Button disabled={!season?.isActive} onClick={() => setIsAdding(true)}>
            <FilePlus2 aria-hidden />
            Add contract
          </Button>
        }
      />

      <SeasonGate missingDescription="Seed contracts belong to a season. Create the season to start adding contracts to it.">
        {(current) => (
          <SeasonSeedContracts season={current} search={search} onSearchChange={onSearchChange} />
        )}
      </SeasonGate>

      {season && (
        <AddContractSheet
          open={isAdding}
          season={season}
          defaultUnit={search.tab === 'entries' && search.unit === 'bags' ? 'BAGS' : 'ACRES'}
          onClose={() => setIsAdding(false)}
        />
      )}
    </div>
  )
}

/** Mounted once per season, so the filters reset when the season changes. */
function SeasonSeedContracts({
  season,
  search,
  onSearchChange,
}: SeedContractsPageProps & { season: Season }) {
  const {
    data: contracts,
    error,
    isFetching,
    refetch,
  } = useQuery(seedContractsQueryOptions(season.id))
  const [filters, setFilters] = useState(EMPTY_FILTERS)

  const tab = search.tab ?? 'overview'
  const unit = search.unit ?? 'acres'
  const groupBy = search.by ?? 'farmer'
  const thenBy = search.then === groupBy ? undefined : search.then

  if (!contracts) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading seed contracts">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load seed contracts</AlertTitle>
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
      value={tab}
      onValueChange={(value) => {
        const next = SEED_CONTRACT_TABS.find((candidate) => candidate === value)
        if (next) onSearchChange({ tab: next === 'overview' ? undefined : next })
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="overview" className="px-3">
          <ChartNoAxesColumn aria-hidden />
          Overview
        </TabsTrigger>
        <TabsTrigger value="entries" className="px-3">
          <TableProperties aria-hidden />
          Data entries
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="min-w-0">
        <OverviewTab
          season={season.name}
          contracts={contracts}
          filters={filters}
          onFiltersChange={setFilters}
          groupBy={groupBy}
          thenBy={thenBy}
          onGroupingChange={(by, then) =>
            onSearchChange({ by: by === 'farmer' ? undefined : by, then })
          }
        />
      </TabsContent>
      <TabsContent value="entries" className="min-w-0">
        <EntriesTab
          season={season.name}
          contracts={contracts}
          unit={unit}
          onUnitChange={(next) => onSearchChange({ unit: next === 'acres' ? undefined : next })}
        />
      </TabsContent>
    </Tabs>
  )
}
