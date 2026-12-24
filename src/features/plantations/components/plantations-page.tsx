import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, Sprout, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import {
  fieldPlantationsQueryOptions,
  plantationDispatchesQueryOptions,
} from '../api/plantations.queries'
import type { FieldPlantation } from '../api/types'
import {
  PLANTATION_TABS,
  type PlantationDimension,
  type PlantationSearch,
  type PlantationUnit,
} from '../search'
import { DeletePlantationDialog } from './delete-plantation-dialog'
import { PlantationDetailsSheet } from './plantation-details-sheet'
import { PlantationFormSheet, type PlantationFormTarget } from './plantation-form-sheet'
import { PlantationOverviewTab } from './plantation-overview-tab'
import { PlantationsTable } from './plantations-table'

type PlantationsPageProps = {
  search: PlantationSearch
  onSearchChange: (patch: PlantationSearch) => void
}

export function PlantationsPage({ search, onSearchChange }: PlantationsPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<PlantationFormTarget | null>(null)
  const [viewing, setViewing] = useState<FieldPlantation | null>(null)
  const [deleting, setDeleting] = useState<FieldPlantation | null>(null)
  const tab = search.tab ?? 'entries'

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Plantation"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so plantations can be viewed but not changed.`
            : `Sowings recorded on farmer fields in season ${selectedSeason}.`
        }
        actions={
          tab === 'entries' ? (
            <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
              <Sprout aria-hidden />
              Add plantation
            </Button>
          ) : undefined
        }
      />

      <SeasonGate missingDescription="Plantations belong to a season. Create the season to start recording sowings.">
        {(current) => (
          <SeasonPlantations
            season={current}
            search={search}
            onSearchChange={onSearchChange}
            onView={setViewing}
            onEdit={(plantation) => setFormTarget({ mode: 'edit', plantation })}
            onDelete={setDeleting}
          />
        )}
      </SeasonGate>

      {season && (
        <>
          <PlantationFormSheet
            target={formTarget}
            season={season}
            onClose={() => setFormTarget(null)}
          />
          <PlantationDetailsSheet
            plantation={viewing}
            canEdit={season.isActive}
            onEdit={(plantation) => {
              setViewing(null)
              setFormTarget({ mode: 'edit', plantation })
            }}
            onClose={() => setViewing(null)}
          />
          <DeletePlantationDialog
            plantation={deleting}
            season={season}
            onClose={() => setDeleting(null)}
          />
        </>
      )}
    </div>
  )
}

type SeasonPlantationsProps = {
  season: Season
  search: PlantationSearch
  onSearchChange: (patch: PlantationSearch) => void
  onView: (plantation: FieldPlantation) => void
  onEdit: (plantation: FieldPlantation) => void
  onDelete: (plantation: FieldPlantation) => void
}

function SeasonPlantations({
  season,
  search,
  onSearchChange,
  onView,
  onEdit,
  onDelete,
}: SeasonPlantationsProps) {
  const plantations = useQuery(fieldPlantationsQueryOptions(season))
  const dispatches = useQuery(plantationDispatchesQueryOptions(season))
  const viewKey = `plantations:${season.id}`
  const tab = search.tab ?? 'entries'
  const error = plantations.error ?? dispatches.error

  if (!plantations.data || !dispatches.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading plantations">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = plantations.isFetching || dispatches.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load plantations</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            if (plantations.error) void plantations.refetch()
            if (dispatches.error) void dispatches.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        const next = PLANTATION_TABS.find((candidate) => candidate === value)
        if (next) onSearchChange({ tab: next === 'entries' ? undefined : next })
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="entries" className="px-3">
          <TableProperties aria-hidden />
          Entries
        </TabsTrigger>
        <TabsTrigger value="overview" className="px-3">
          <ChartNoAxesColumn aria-hidden />
          Overview
        </TabsTrigger>
      </TabsList>

      <TabsContent value="entries" className="min-w-0">
        <PlantationsTable
          season={season}
          viewKey={viewKey}
          plantations={plantations.data}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TabsContent>
      <TabsContent value="overview" className="min-w-0">
        <PlantationOverviewTab
          season={season}
          viewKey={`${viewKey}:overview`}
          plantations={plantations.data}
          dispatches={dispatches.data}
          unit={search.unit ?? 'bags'}
          groupBy={search.by ?? 'farmer'}
          onUnitChange={(unit: PlantationUnit) =>
            onSearchChange({ unit: unit === 'bags' ? undefined : unit })
          }
          onGroupByChange={(by: PlantationDimension) =>
            onSearchChange({ by: by === 'farmer' ? undefined : by })
          }
        />
      </TabsContent>
    </Tabs>
  )
}
