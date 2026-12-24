import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { CircleAlert, MapPinPlus } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { farmerFieldsQueryOptions } from '../api/fields.queries'
import type { FarmerField } from '../api/types'
import { FieldFormSheet, type FieldFormTarget } from './field-form-sheet'
import { FieldsTable } from './fields-table'

export function FieldsPage() {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [formTarget, setFormTarget] = useState<FieldFormTarget | null>(null)
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Field list"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so fields can be viewed but not changed.`
            : `Land parcels registered for farmers in season ${selectedSeason}.`
        }
        actions={
          <Button disabled={!season?.isActive} onClick={() => setFormTarget({ mode: 'create' })}>
            <MapPinPlus aria-hidden />
            Add field
          </Button>
        }
      />

      <SeasonGate missingDescription="Fields belong to a season. Create the season to start registering farmer fields.">
        {(current) => (
          <SeasonFields
            season={current}
            onView={(field) =>
              void navigate({ to: '/admin/fields/$fieldId', params: { fieldId: field.id } })
            }
            onEdit={(field) => setFormTarget({ mode: 'edit', field })}
          />
        )}
      </SeasonGate>

      {season && (
        <FieldFormSheet
          target={formTarget}
          season={season}
          onClose={() => setFormTarget(null)}
        />
      )}
    </div>
  )
}

type SeasonFieldsProps = {
  season: Season
  onView: (field: FarmerField) => void
  onEdit: (field: FarmerField) => void
}

function SeasonFields({ season, onView, onEdit }: SeasonFieldsProps) {
  const { data: fields, error, isFetching, refetch } = useQuery(farmerFieldsQueryOptions(season))
  const viewKey = `fields:${season.id}`

  if (!fields) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading fields">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load fields</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <FieldsTable
      season={season}
      viewKey={viewKey}
      fields={fields}
      onView={onView}
      onEdit={onEdit}
    />
  )
}
