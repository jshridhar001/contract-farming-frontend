import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, Droplets } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { farmerFieldsQueryOptions } from '@/features/fields/api/fields.queries'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { fieldIrrigationsQueryOptions } from '../api/irrigations.queries'
import type { FieldIrrigation } from '../api/types'
import { DeleteIrrigationDialog } from './delete-irrigation-dialog'
import { IrrigationDetailsSheet } from './irrigation-details-sheet'
import { IrrigationFormSheet, type IrrigationFormTarget } from './irrigation-form-sheet'
import { IrrigationsTable } from './irrigations-table'

export function IrrigationsPage() {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<IrrigationFormTarget | null>(null)
  const [viewing, setViewing] = useState<FieldIrrigation | null>(null)
  const [deleting, setDeleting] = useState<FieldIrrigation | null>(null)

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
          <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
            <Droplets aria-hidden />
            Add irrigation
          </Button>
        }
      />

      <SeasonGate missingDescription="Irrigations belong to a season. Create the season to start recording waterings.">
        {(current) => (
          <SeasonIrrigations
            season={current}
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
  onView: (irrigation: FieldIrrigation) => void
  onEdit: (irrigation: FieldIrrigation) => void
  onDelete: (irrigation: FieldIrrigation) => void
}

function SeasonIrrigations({ season, onView, onEdit, onDelete }: SeasonIrrigationsProps) {
  const irrigations = useQuery(fieldIrrigationsQueryOptions(season))
  const fields = useQuery(farmerFieldsQueryOptions(season))
  const viewKey = `irrigations:${season.id}`
  const error = irrigations.error ?? fields.error

  if (!irrigations.data || !fields.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading irrigations">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = irrigations.isFetching || fields.isFetching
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
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <IrrigationsTable
      season={season}
      viewKey={viewKey}
      irrigations={irrigations.data}
      onView={onView}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  )
}
