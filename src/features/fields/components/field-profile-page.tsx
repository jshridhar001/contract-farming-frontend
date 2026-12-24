import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CircleAlert, Pencil, Plus } from 'lucide-react'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { farmerFieldQueryOptions } from '../api/fields.queries'
import { getFieldSurvey } from '../lib/field-survey'
import { FieldFormSheet, type FieldFormTarget } from './field-form-sheet'
import { FieldMapDetailsCard } from './field-map-details-card'
import { LazyFieldMap } from './lazy-field-map'

type FieldProfilePageProps = {
  fieldId: string
}

export function FieldProfilePage({ fieldId }: FieldProfilePageProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <SeasonGate missingDescription="Fields belong to a season. Create the season to open a field profile.">
        {(current) => (
          <SeasonFieldProfile season={current} fieldId={fieldId} canEdit={current.isActive} />
        )}
      </SeasonGate>
    </div>
  )
}

function SeasonFieldProfile({
  season,
  fieldId,
  canEdit,
}: {
  season: Season
  fieldId: string
  canEdit: boolean
}) {
  const { data: field, error, isPending, isFetching, refetch } = useQuery(
    farmerFieldQueryOptions(season, fieldId),
  )
  const [formTarget, setFormTarget] = useState<FieldFormTarget | null>(null)
  const [tab, setTab] = useState('activities')
  const survey = useMemo(() => getFieldSurvey(field?.geoLocation), [field?.geoLocation])

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
          render={<Link to="/admin/fields" />}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
        {field ? (
          <Button
            variant="outline"
            size="sm"
            disabled={!canEdit}
            onClick={() => setFormTarget({ mode: 'edit', field })}
          >
            <Pencil data-icon="inline-start" aria-hidden />
            Edit
          </Button>
        ) : null}
      </div>

      {isPending ? <Skeleton className="h-[70vh] min-h-80 w-full rounded-xl" /> : null}

      {error ? (
        <div className="flex flex-col items-start gap-3">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not load this field</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
          <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Trying again…' : 'Try again'}
          </Button>
        </div>
      ) : null}

      {!isPending && !error && !field ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>Field not found</EmptyTitle>
            <EmptyDescription>
              This parcel is not registered in season {season.name}.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : null}

      {field ? (
        <div className="flex min-w-0 flex-col gap-6">
          <div className="relative h-[70vh] min-h-80">
            {survey ? (
              <LazyFieldMap
                polygons={survey.polygons}
                interactive
                className="h-full w-full rounded-xl"
                label={`Map of ${field.name}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-muted px-4 text-center text-sm text-muted-foreground">
                No plot boundary
              </div>
            )}
            <FieldMapDetailsCard field={field} survey={survey} />
          </div>

          <Tabs value={tab} onValueChange={setTab} className="w-full gap-4">
            <TabsList className="w-full">
              <TabsTrigger value="activities">Field Activities</TabsTrigger>
              <TabsTrigger value="visits">Field Visits</TabsTrigger>
            </TabsList>
            <TabsContent value="activities">
              <EmptyTimeline
                title="Timeline"
                countLabel="0 steps recorded"
                emptyLabel="No steps recorded yet."
                actionLabel="Add step"
              />
            </TabsContent>
            <TabsContent value="visits">
              <EmptyTimeline
                title="Timeline"
                countLabel="0 visits recorded"
                emptyLabel="No visits recorded yet."
                actionLabel="Add visit"
              />
            </TabsContent>
          </Tabs>
        </div>
      ) : null}

      <FieldFormSheet target={formTarget} season={season} onClose={() => setFormTarget(null)} />
    </div>
  )
}

function EmptyTimeline({
  title,
  countLabel,
  emptyLabel,
  actionLabel,
}: {
  title: string
  countLabel: string
  emptyLabel: string
  actionLabel: string
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{countLabel}</p>
        </div>
        <Button className="h-11 shrink-0 px-4 sm:h-9" disabled>
          <Plus />
          {actionLabel}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">{emptyLabel}</p>
    </div>
  )
}
