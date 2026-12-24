import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, ClipboardPlus, TableProperties } from 'lucide-react'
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
import { seedContractsQueryOptions } from '@/features/seed-contracts/api/seed-contracts.queries'
import { EMPTY_FILTERS } from '@/features/seed-contracts/lib/filters'
import { useSelectedSeason } from '@/stores/session-store'
import { useRememberedState } from '@/stores/view-state-store'
import { seedRequisitionsQueryOptions } from '../api/seed-requisitions.queries'
import { SEED_REQUISITION_TABS, type SeedRequisitionsSearch } from '../schemas'
import { EntriesTab } from './entries-tab'
import { OverviewTab } from './overview-tab'
import { RequisitionFormSheet, type RequisitionFormTarget } from './requisition-form-sheet'
import type { RequisitionActions } from './requisitions-table'

type SeedRequisitionsPageProps = {
  search: SeedRequisitionsSearch
  onSearchChange: (patch: SeedRequisitionsSearch) => void
}

export function SeedRequisitionsPage({ search, onSearchChange }: SeedRequisitionsPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<RequisitionFormTarget | null>(null)
  const [historyTarget, setHistoryTarget] = useState<HistoryTarget | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Seed requisitions"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so requisitions can be viewed but not changed.`
            : `Seed requested by farmers against their contracts for season ${selectedSeason}.`
        }
        actions={
          <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
            <ClipboardPlus aria-hidden />
            Add requisition
          </Button>
        }
      />
      <SeasonGate missingDescription="Seed requisitions belong to a season. Create the season to start recording them.">
        {(current) => (
          <SeasonSeedRequisitions
            season={current}
            search={search}
            onSearchChange={onSearchChange}
            onEdit={(requisition) => setFormTarget({ mode: 'edit', requisition })}
            onHistory={({ id, farmer, variety, seedSize }) =>
              setHistoryTarget({
                module: 'seed-requisitions',
                entityId: id,
                noun: 'Seed requisition',
                name: `${farmer.name} · ${variety.name}${seedSize ? ` ${seedSize.name}` : ''}`,
              })
            }
          />
        )}
      </SeasonGate>

      {season && (
        <RequisitionFormSheet
          target={formTarget}
          season={season}
          onClose={() => setFormTarget(null)}
        />
      )}
      <HistorySheet target={historyTarget} onClose={() => setHistoryTarget(null)} />
    </div>
  )
}

function SeasonSeedRequisitions({
  season,
  search,
  onSearchChange,
  onEdit,
  onHistory,
}: SeedRequisitionsPageProps & RequisitionActions & { season: Season }) {
  const requisitions = useQuery(seedRequisitionsQueryOptions(season.id))
  const contracts = useQuery(seedContractsQueryOptions(season.id))
  const viewKey = `seed-requisitions:${season.id}`
  const [filters, setFilters] = useRememberedState(`${viewKey}:overview:filters`, EMPTY_FILTERS)

  if (!requisitions.data || !contracts.data) {
    const error = requisitions.error ?? contracts.error
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading seed requisitions">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = requisitions.isFetching || contracts.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load seed requisitions</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            void requisitions.refetch()
            void contracts.refetch()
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
        const next = SEED_REQUISITION_TABS.find((candidate) => candidate === value)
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
          contracts={contracts.data}
          requisitions={requisitions.data}
          filters={filters}
          onFiltersChange={setFilters}
          groupBy={search.by ?? 'farmer'}
          onGroupByChange={(by) => onSearchChange({ by: by === 'farmer' ? undefined : by })}
        />
      </TabsContent>
      <TabsContent value="entries" className="min-w-0">
        <EntriesTab
          season={season}
          viewKey={viewKey}
          requisitions={requisitions.data}
          unit={search.unit ?? 'acres'}
          onUnitChange={(unit) => onSearchChange({ unit: unit === 'acres' ? undefined : unit })}
          onEdit={onEdit}
          onHistory={onHistory}
        />
      </TabsContent>
    </Tabs>
  )
}
