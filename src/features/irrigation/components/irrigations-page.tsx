import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, Droplets, TableProperties } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { farmerFieldsQueryOptions } from '@/features/fields/api/fields.queries'
import { fieldPlantationsQueryOptions } from '@/features/plantations/api/plantations.queries'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { fieldIrrigationsQueryOptions } from '../api/irrigations.queries'
import type { FieldIrrigation } from '../api/types'
import {
  IRRIGATION_TABS,
  type IrrigationDimension,
  type IrrigationSearch,
} from '../search'
import { DeleteIrrigationDialog } from './delete-irrigation-dialog'
import { IrrigationDetailsSheet } from './irrigation-details-sheet'
import { IrrigationFormSheet, type IrrigationFormTarget } from './irrigation-form-sheet'
import { IrrigationOverviewTab } from './irrigation-overview-tab'
import { IrrigationsTable } from './irrigations-table'

type IrrigationsPageProps = {
  search: IrrigationSearch
  onSearchChange: (patch: IrrigationSearch) => void
}

export function IrrigationsPage({ search, onSearchChange }: IrrigationsPageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<IrrigationFormTarget | null>(null)
  const [viewing, setViewing] = useState<FieldIrrigation | null>(null)
  const [deleting, setDeleting] = useState<FieldIrrigation | null>(null)
  const tab = search.tab ?? 'overview'

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Irrigation"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so irrigations can be viewed but not changed.`
            : `Watering cycles recorded on farmer fields in season ${selectedSeason}.`
        }
        actions={
          tab === 'entries' ? (
            <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
              <Droplets aria-hidden />
              Add irrigation
            </Button>
          ) : undefined
        }
      />

      <SeasonGate missingDescription="Irrigations belong to a season. Create the season to start recording waterings.">
        {(current) => (
          <SeasonIrrigations
            season={current}
            search={search}
            onSearchChange={onSearchChange}
            onView={setViewing}
            onEdit={(irrigation) => setFormTarget({ mode: 'edit', irrigation })}
            onDelete={setDeleting}
          />
        )}
      </SeasonGate>

      {season && (
        <>
          <IrrigationFormSheet
            target={formTarget}
            season={season}
            onClose={() => setFormTarget(null)}
          />
          <IrrigationDetailsSheet
            irrigation={viewing}
            canEdit={season.isActive}
            onEdit={(irrigation) => {
              setViewing(null)
              setFormTarget({ mode: 'edit', irrigation })
            }}
            onClose={() => setViewing(null)}
          />
          <DeleteIrrigationDialog
            irrigation={deleting}
            season={season}
            onClose={() => setDeleting(null)}
          />
        </>
      )}
    </div>
  )
}

type SeasonIrrigationsProps = {
  season: Season
  search: IrrigationSearch
  onSearchChange: (patch: IrrigationSearch) => void
  onView: (irrigation: FieldIrrigation) => void
  onEdit: (irrigation: FieldIrrigation) => void
  onDelete: (irrigation: FieldIrrigation) => void
}

function SeasonIrrigations({
  season,
  search,
  onSearchChange,
  onView,
  onEdit,
  onDelete,
}: SeasonIrrigationsProps) {
  const irrigations = useQuery(fieldIrrigationsQueryOptions(season))
  const fields = useQuery(farmerFieldsQueryOptions(season))
  const plantations = useQuery(fieldPlantationsQueryOptions(season))
  const viewKey = `irrigations:${season.id}`
  const tab = search.tab ?? 'overview'
  const error = irrigations.error ?? fields.error ?? plantations.error

  if (!irrigations.data || !fields.data || !plantations.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading irrigations">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = irrigations.isFetching || fields.isFetching || plantations.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load irrigations</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            if (irrigations.error) void irrigations.refetch()
            if (fields.error) void fields.refetch()
            if (plantations.error) void plantations.refetch()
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
        const next = IRRIGATION_TABS.find((candidate) => candidate === value)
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
        <IrrigationOverviewTab
          season={season}
          viewKey={`${viewKey}:overview`}
          fields={fields.data}
          plantations={plantations.data}
          irrigations={irrigations.data}
          groupBy={search.by ?? 'family'}
          onGroupByChange={(by: IrrigationDimension) =>
            onSearchChange({ by: by === 'family' ? undefined : by })
          }
        />
      </TabsContent>
      <TabsContent value="entries" className="min-w-0">
        <IrrigationsTable
          season={season}
          viewKey={viewKey}
          irrigations={irrigations.data}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </TabsContent>
    </Tabs>
  )
}
