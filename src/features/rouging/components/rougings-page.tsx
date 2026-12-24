import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bug, CircleAlert } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fieldPlantationsQueryOptions } from '@/features/plantations/api/plantations.queries'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { fieldRougingsQueryOptions } from '../api/rougings.queries'
import type { FieldRouging } from '../api/types'
import { DeleteRougingDialog } from './delete-rouging-dialog'
import { RougingDetailsSheet } from './rouging-details-sheet'
import { RougingFormSheet, type RougingFormTarget } from './rouging-form-sheet'
import { RougingsTable } from './rougings-table'

export function RougingsPage() {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<RougingFormTarget | null>(null)
  const [viewing, setViewing] = useState<FieldRouging | null>(null)
  const [deleting, setDeleting] = useState<FieldRouging | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Rouging"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so rougings can be viewed but not changed.`
            : `Virus-infected and off-variety plants removed from plantations in season ${selectedSeason}.`
        }
        actions={
          <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
            <Bug aria-hidden />
            Add rouging
          </Button>
        }
      />

      <SeasonGate missingDescription="Rougings belong to a season. Create the season to start recording them.">
        {(current) => (
          <SeasonRougings
            season={current}
            onView={setViewing}
            onEdit={(rouging) => setFormTarget({ mode: 'edit', rouging })}
            onDelete={setDeleting}
          />
        )}
      </SeasonGate>

      {season && (
        <>
          <RougingFormSheet
            target={formTarget}
            season={season}
            onClose={() => setFormTarget(null)}
          />
          <RougingDetailsSheet
            rouging={viewing}
            canEdit={season.isActive}
            onEdit={(rouging) => {
              setViewing(null)
              setFormTarget({ mode: 'edit', rouging })
            }}
            onClose={() => setViewing(null)}
          />
          <DeleteRougingDialog
            rouging={deleting}
            season={season}
            onClose={() => setDeleting(null)}
          />
        </>
      )}
    </div>
  )
}

type SeasonRougingsProps = {
  season: Season
  onView: (rouging: FieldRouging) => void
  onEdit: (rouging: FieldRouging) => void
  onDelete: (rouging: FieldRouging) => void
}

function SeasonRougings({ season, onView, onEdit, onDelete }: SeasonRougingsProps) {
  const rougings = useQuery(fieldRougingsQueryOptions(season))
  const plantations = useQuery(fieldPlantationsQueryOptions(season))
  const viewKey = `rougings:${season.id}`
  const error = rougings.error ?? plantations.error

  if (!rougings.data || !plantations.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading rougings">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = rougings.isFetching || plantations.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load rougings</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            if (rougings.error) void rougings.refetch()
            if (plantations.error) void plantations.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <RougingsTable
      season={season}
      viewKey={viewKey}
      rougings={rougings.data}
      onView={onView}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  )
}
