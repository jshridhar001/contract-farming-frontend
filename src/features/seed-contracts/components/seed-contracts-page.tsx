import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, FilePlus2, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  HistorySheet,
  type HistoryTarget,
} from '@/features/activity-log/components/history-sheet'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { useRememberedState } from '@/stores/view-state-store'
import { seedContractsQueryOptions } from '../api/seed-contracts.queries'
import { EMPTY_FILTERS } from '../lib/filters'
import type { SeedContract } from '../api/types'
import { SEED_CONTRACT_TABS, type SeedContractsSearch } from '../schemas'
import { ContractFormSheet, type ContractFormTarget } from './contract-form-sheet'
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
  const [formTarget, setFormTarget] = useState<ContractFormTarget | null>(null)
  const [historyTarget, setHistoryTarget] = useState<HistoryTarget | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seed contracts"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so contracts can be viewed but not changed.`
            : `Acres and bags contracted with farmers for season ${selectedSeason}.`
        }
        actions={
          <Button
            disabled={!season?.isActive}
            onClick={() =>
              setFormTarget({
                mode: 'create',
                unit: search.tab === 'entries' && search.unit === 'bags' ? 'BAGS' : 'ACRES',
              })
            }
          >
            <FilePlus2 aria-hidden />
            Add contract
          </Button>
        }
      />

      <SeasonGate missingDescription="Seed contracts belong to a season. Create the season to start adding contracts to it.">
        {(current) => (
          <SeasonSeedContracts
            season={current}
            search={search}
            onSearchChange={onSearchChange}
            onEdit={(contract) => setFormTarget({ mode: 'edit', contract })}
            onHistory={(contract) =>
              setHistoryTarget({
                module: 'seed-contracts',
                entityId: contract.id,
                noun: 'Seed contract',
                name: contractName(contract),
              })
            }
          />
        )}
      </SeasonGate>

      {season && (
        <ContractFormSheet
          target={formTarget}
          season={season}
          onClose={() => setFormTarget(null)}
        />
      )}
      <HistorySheet target={historyTarget} onClose={() => setHistoryTarget(null)} />
    </div>
  )
}

const contractName = ({ farmer, variety, seedSize }: SeedContract) =>
  `${farmer.name} · ${variety.name}${seedSize ? ` ${seedSize.name}` : ''}`

type SeasonSeedContractsProps = SeedContractsPageProps & {
  season: Season
  onEdit: (contract: SeedContract) => void
  onHistory: (contract: SeedContract) => void
}

/** Mounted once per season; each season remembers its own filters. */
function SeasonSeedContracts({
  season,
  search,
  onSearchChange,
  onEdit,
  onHistory,
}: SeasonSeedContractsProps) {
  const {
    data: contracts,
    error,
    isFetching,
    refetch,
  } = useQuery(seedContractsQueryOptions(season.id))
  const viewKey = `seed-contracts:${season.id}`
  const [filters, setFilters] = useRememberedState(`${viewKey}:overview:filters`, EMPTY_FILTERS)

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
          viewKey={`${viewKey}:overview`}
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
          season={season}
          viewKey={viewKey}
          contracts={contracts}
          unit={unit}
          onUnitChange={(next) => onSearchChange({ unit: next === 'acres' ? undefined : next })}
          onEdit={onEdit}
          onHistory={onHistory}
        />
      </TabsContent>
    </Tabs>
  )
}
